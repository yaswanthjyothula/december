import os
import uuid
import shutil
from pathlib import Path
from typing import Optional, List
from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, FileResponse

from backend.app.config import settings
from backend.app.database import (
    init_db,
    list_shipments,
    get_shipment,
    save_shipment,
    delete_shipment,
    get_storage_backend,
)
from backend.app.schema import (
    ApprovalDecisionRequest,
    ShipmentSummary,
    ShipmentExtractedData,
    AuditReport,
    HSClassificationResult,
    SanctionsScreeningResult,
    XMLGenerationResult,
    WorkflowStateResponse,
    AuditLogEntry,
    ApprovalStatus
)
from backend.app.utils import validate_pdf
from backend.app.extract import DocumentExtractor
from backend.app.auditor import DocumentAuditor
from backend.app.hs_classifier import hs_classifier
from backend.app.sanctions import sanctions_checker
from backend.app.agent import TradeComplianceAgent
from backend.app.edi_generator import EDIGenerator
from backend.app.audit_logger import AuditLogger

# Initialize database tables
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Powered Trade Compliance & Customs Agent API"
)

# Enable CORS for configured frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials="*" not in settings.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 1. Health Endpoint
# ==========================================

@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "HEALTHY",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "gemini_model": settings.GEMINI_MODEL,
        "gemini_api_configured": bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here"),
        "storage_backend": get_storage_backend(),
        "supabase_configured": settings.supabase_configured,
    }

# ==========================================
# 2. Document Upload
# ==========================================

@app.post("/upload", tags=["Documents"])
async def upload_documents(
    invoice: Optional[UploadFile] = File(None),
    packing_list: Optional[UploadFile] = File(None),
    bill_of_lading: Optional[UploadFile] = File(None),
    shipment_id: Optional[str] = Form(None)
):
    if not shipment_id:
        shipment_id = f"shp_{uuid.uuid4().hex[:8]}"

    shipment_dir = settings.UPLOAD_DIR / shipment_id
    shipment_dir.mkdir(parents=True, exist_ok=True)

    uploaded_files = {}

    file_mapping = [
        ("invoice", invoice),
        ("packing_list", packing_list),
        ("bill_of_lading", bill_of_lading)
    ]

    for doc_type, file_obj in file_mapping:
        if file_obj and file_obj.filename:
            # Validate extension
            ext = Path(file_obj.filename).suffix.lower()
            if ext not in settings.ALLOWED_EXTENSIONS:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid file extension for {file_obj.filename}. Only PDF is allowed."
                )

            dest_path = shipment_dir / f"{doc_type}{ext}"
            with open(dest_path, "wb") as buffer:
                shutil.copyfileobj(file_obj.file, buffer)

            # Validate PDF integrity
            is_valid, msg = validate_pdf(dest_path)
            if not is_valid:
                dest_path.unlink(missing_ok=True)
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

            uploaded_files[doc_type] = str(dest_path)

    if not uploaded_files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one valid PDF document must be uploaded."
        )

    # Record initial database state
    save_shipment({
        "shipment_id": shipment_id,
        "status": "UPLOADED",
        "current_node": "Document Extraction",
        "files": uploaded_files
    })

    AuditLogger.log(
        shipment_id=shipment_id,
        action="DOCUMENTS_UPLOADED",
        agent="Upload Service",
        description=f"Uploaded {len(uploaded_files)} shipping document(s): {', '.join(uploaded_files.keys())}.",
        metadata={"files": list(uploaded_files.keys())}
    )

    return {
        "shipment_id": shipment_id,
        "status": "UPLOADED",
        "files_uploaded": list(uploaded_files.keys()),
        "message": "Shipping documents uploaded and validated successfully."
    }

# ==========================================
# 3. Extraction Endpoint
# ==========================================

def _resolve_doc_paths(files: dict) -> tuple[Optional[Path], Optional[Path], Optional[Path]]:
    return (
        Path(files["invoice"]) if "invoice" in files else None,
        Path(files["packing_list"]) if "packing_list" in files else None,
        Path(files["bill_of_lading"]) if "bill_of_lading" in files else None,
    )


@app.post("/extract", response_model=ShipmentExtractedData, tags=["AI Extraction"])
def extract_documents(shipment_id: str = Form(...)):
    shipment = get_shipment(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found.")

    inv_p, pl_p, bl_p = _resolve_doc_paths(shipment.get("files", {}))

    extracted = DocumentExtractor.extract_all(
        shipment_id=shipment_id,
        invoice_path=inv_p,
        packing_list_path=pl_p,
        bill_of_lading_path=bl_p
    )

    save_shipment({
        "shipment_id": shipment_id,
        "status": "EXTRACTED",
        "extracted_data": extracted.model_dump()
    })

    AuditLogger.log(
        shipment_id=shipment_id,
        action="DATA_EXTRACTION_COMPLETED",
        agent="Document Extractor",
        description="Extracted structured trade data from documents using Gemini / parser engine.",
        metadata={"overall_confidence": extracted.overall_confidence}
    )

    return extracted

# ==========================================
# 4. Discrepancy Audit Endpoint
# ==========================================

@app.post("/audit", response_model=AuditReport, tags=["Auditing"])
def audit_shipment(shipment_id: str = Form(...)):
    shipment = get_shipment(shipment_id)
    if not shipment or not shipment.get("extracted_data"):
        raise HTTPException(status_code=400, detail="Shipment must be extracted before auditing.")

    extracted_obj = ShipmentExtractedData(**shipment["extracted_data"])
    report = DocumentAuditor.audit_shipment(extracted_obj)

    save_shipment({
        "shipment_id": shipment_id,
        "status": "AUDITED",
        "discrepancy_count": len(report.items),
        "audit_report": report.model_dump()
    })

    return report

# ==========================================
# 5. HS Classification Endpoint
# ==========================================

@app.post("/classify", response_model=HSClassificationResult, tags=["Classification"])
def classify_shipment(
    shipment_id: str = Form(...),
    product_description: Optional[str] = Form(None),
    declared_code: Optional[str] = Form(None)
):
    if not product_description:
        shipment = get_shipment(shipment_id)
        if shipment and shipment.get("extracted_data"):
            ext = ShipmentExtractedData(**shipment["extracted_data"])
            inv = ext.commercial_invoice
            product_description = (inv.line_items[0].description if inv and inv.line_items else None) or "Electronic control unit"
            if not declared_code and inv and inv.line_items:
                declared_code = inv.line_items[0].hs_code_declared

    res = hs_classifier.classify_product(
        shipment_id=shipment_id,
        product_description=product_description or "Electronic control unit",
        declared_code=declared_code
    )

    save_shipment({
        "shipment_id": shipment_id,
        "hs_result": res.model_dump()
    })

    return res

# ==========================================
# 6. Sanctions Screening Endpoint
# ==========================================

@app.post("/screen", response_model=SanctionsScreeningResult, tags=["Compliance"])
def screen_entities(shipment_id: str = Form(...)):
    shipment = get_shipment(shipment_id)
    if not shipment or not shipment.get("extracted_data"):
        raise HTTPException(status_code=400, detail="Shipment must be extracted before screening.")

    ext = ShipmentExtractedData(**shipment["extracted_data"])
    shipper = ext.commercial_invoice.shipper if ext.commercial_invoice else None
    consignee = ext.commercial_invoice.consignee if ext.commercial_invoice else None

    res = sanctions_checker.screen_parties(
        shipment_id=shipment_id,
        shipper=shipper,
        consignee=consignee
    )

    save_shipment({
        "shipment_id": shipment_id,
        "sanctions_result": res.model_dump()
    })

    return res

# ==========================================
# 7. LangGraph Agent Workflow Endpoints
# ==========================================

@app.post("/workflow/run", tags=["Agent Workflow"])
def run_agent_workflow(shipment_id: str = Form(...)):
    shipment = get_shipment(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found.")

    # If extraction hasn't happened yet, run it
    if not shipment.get("extracted_data"):
        inv_p, pl_p, bl_p = _resolve_doc_paths(shipment.get("files", {}))
        extracted_obj = DocumentExtractor.extract_all(shipment_id, inv_p, pl_p, bl_p)
    else:
        extracted_obj = ShipmentExtractedData(**shipment["extracted_data"])

    # Run LangGraph pipeline
    final_state = TradeComplianceAgent.run_initial_pipeline(shipment_id, extracted_obj)
    return final_state

@app.post("/workflow/resume", tags=["Agent Workflow"])
def resume_agent_workflow(
    shipment_id: str = Form(...),
    decision: ApprovalStatus = Form(...),
    reviewer_name: str = Form(...),
    notes: Optional[str] = Form(None),
    selected_hs_code: Optional[str] = Form(None),
    override_gross_weight_kg: Optional[float] = Form(None)
):
    decision_dict = {
        "decision": decision.value,
        "reviewer_name": reviewer_name,
        "notes": notes,
        "selected_hs_code": selected_hs_code,
        "override_gross_weight_kg": override_gross_weight_kg
    }
    try:
        return TradeComplianceAgent.resume_with_human_decision(shipment_id, decision_dict)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

# ==========================================
# 8. Human Approval & Rejection Endpoint
# ==========================================

@app.post("/approve", tags=["Human Approval"])
def submit_approval_decision(request: ApprovalDecisionRequest, shipment_id: str = Query(...)):
    try:
        final_state = TradeComplianceAgent.resume_with_human_decision(shipment_id, request.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return {
        "shipment_id": shipment_id,
        "decision": request.decision.value,
        "reviewer_name": request.reviewer_name,
        "status": final_state.get("status"),
        "has_xml": bool(final_state.get("customs_xml"))
    }

# ==========================================
# 9. EDI / XML Generation Endpoint
# ==========================================

@app.post("/generate-xml", response_model=XMLGenerationResult, tags=["Declaration"])
def generate_xml_declaration(
    shipment_id: str = Form(...),
    reviewer_name: str = Form("Licensed Customs Broker")
):
    shipment = get_shipment(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found.")

    # ENFORCE APPROVAL POLICY: Never generate XML without approval
    approval = shipment.get("approval_record")
    if not approval or approval.get("status") != "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Declaration generation BLOCKED. Human broker approval is mandatory before XML generation."
        )

    if not shipment.get("extracted_data"):
        raise HTTPException(status_code=400, detail="Missing extracted shipment data.")

    extracted_obj = ShipmentExtractedData(**shipment["extracted_data"])
    hs_code = approval.get("selected_hs_code") or (shipment.get("hs_result", {}) or {}).get("suggested_code", "8537.10")
    override_w = approval.get("override_gross_weight_kg")

    res = EDIGenerator.generate_customs_declaration(
        shipment_id=shipment_id,
        extracted=extracted_obj,
        approved_hs_code=hs_code,
        reviewer_name=approval.get("reviewer_name", reviewer_name),
        override_weight_kg=override_w
    )

    save_shipment({
        "shipment_id": shipment_id,
        "customs_xml": res.xml_content
    })

    return res

@app.get("/shipments/{shipment_id}/xml", tags=["Declaration"])
def download_customs_xml(shipment_id: str):
    shipment = get_shipment(shipment_id)
    if not shipment or not shipment.get("customs_xml"):
        raise HTTPException(status_code=404, detail="Customs XML not generated or shipment not found.")

    return Response(
        content=shipment["customs_xml"],
        media_type="application/xml",
        headers={"Content-Disposition": f"attachment; filename=customs_declaration_{shipment_id}.xml"}
    )

# ==========================================
# 10. Shipment Management & Audit Trail
# ==========================================

@app.get("/shipments", response_model=List[ShipmentSummary], tags=["Shipments"])
def get_all_shipments():
    raw_list = list_shipments()
    return [ShipmentSummary(**item) for item in raw_list]

@app.get("/shipments/{shipment_id}", tags=["Shipments"])
def get_shipment_details(shipment_id: str):
    shipment = get_shipment(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found.")
    return shipment

@app.delete("/shipments/{shipment_id}", tags=["Shipments"])
def remove_shipment(shipment_id: str):
    success = delete_shipment(shipment_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Shipment {shipment_id} not found.")
    return {"message": f"Shipment {shipment_id} deleted successfully."}

@app.get("/shipments/{shipment_id}/document/{doc_type}", tags=["Documents"])
def get_shipment_document(shipment_id: str, doc_type: str):
    shipment = get_shipment(shipment_id)
    if not shipment or not shipment.get("files"):
        raise HTTPException(status_code=404, detail="Shipment files not found.")
    
    files = shipment["files"]
    if doc_type not in files:
        raise HTTPException(status_code=404, detail=f"Document type '{doc_type}' not found for shipment {shipment_id}.")
    
    file_path = Path(files[doc_type])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail=f"File {file_path.name} not found on disk.")
    
    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=file_path.name
    )

@app.get("/audit/{shipment_id}", response_model=List[AuditLogEntry], tags=["Audit Trail"])
def get_shipment_audit_trail(shipment_id: str):
    return AuditLogger.get_logs(shipment_id)

# ==========================================
# 11. One-Click Demo Preset Loader & Samples
# ==========================================

@app.get("/demo/sample-pdf/{doc_type}", tags=["Demo"])
def get_sample_pdf(doc_type: str):
    """
    Directly serves a sample synthetic PDF for Commercial Invoice, Packing List, or Bill of Lading.
    """
    from backend.synthetic_docs.generator import generate_demo_shipments
    demos = generate_demo_shipments()
    files = demos["DEMO_A"]["files"]
    if doc_type not in files:
        raise HTTPException(status_code=404, detail=f"Document type '{doc_type}' not found.")
    
    file_path = Path(files[doc_type])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Sample file not generated.")
    
    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=file_path.name
    )

@app.post("/demo/load-preset", tags=["Demo"])
def load_demo_preset(preset: str = Form(...)):
    """
    Loads pre-configured synthetic shipments instantly for hackathon demo.
    preset='DEMO_A_ERROR' or preset='DEMO_B_CLEAN'
    """
    from backend.synthetic_docs.generator import generate_demo_shipments
    shipments = generate_demo_shipments()

    if preset == "DEMO_A_ERROR":
        target = shipments.get("DEMO_A")
    elif preset == "DEMO_B_CLEAN":
        target = shipments.get("DEMO_B")
    else:
        raise HTTPException(status_code=400, detail="Unknown preset. Use DEMO_A_ERROR or DEMO_B_CLEAN.")

    if not target:
        raise HTTPException(status_code=500, detail="Demo shipments could not be loaded.")

    shipment_id = target["shipment_id"]

    # Reset any previous demo run so audit logs and approval state start clean
    delete_shipment(shipment_id)

    # Save to database
    save_shipment({
        "shipment_id": shipment_id,
        "status": "UPLOADED",
        "current_node": "Document Extraction",
        "files": target["files"]
    })

    # Run extraction and initial pipeline
    inv_p, pl_p, bl_p = _resolve_doc_paths(target["files"])
    extracted = DocumentExtractor.extract_all(shipment_id, inv_p, pl_p, bl_p)
    pipeline_state = TradeComplianceAgent.run_initial_pipeline(shipment_id, extracted)

    return {
        "message": f"Successfully loaded and analyzed {preset}",
        "shipment_id": shipment_id,
        "state": pipeline_state
    }
