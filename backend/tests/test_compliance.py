import io
import pytest
from pathlib import Path
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.config import settings
from backend.app.schema import (
    CommercialInvoiceData,
    PackingListData,
    BillOfLadingData,
    ShipmentExtractedData,
    PartyInfo,
    LineItem,
    PackageItem,
    ApprovalStatus,
    DiscrepancySeverity
)
from backend.app.extract import DocumentExtractor
from backend.app.auditor import DocumentAuditor
from backend.app.hs_classifier import hs_classifier
from backend.app.sanctions import sanctions_checker
from backend.app.edi_generator import EDIGenerator
from backend.app.agent import TradeComplianceAgent
from backend.app.database import get_shipment, save_shipment
from backend.synthetic_docs.generator import generate_demo_shipments

client = TestClient(app)

@pytest.fixture(scope="session")
def demo_shipments():
    return generate_demo_shipments()

# ==========================================
# 1. Valid PDF Upload Test
# ==========================================
def test_valid_pdf_upload(demo_shipments):
    inv_path = Path(demo_shipments["DEMO_A"]["files"]["invoice"])
    with open(inv_path, "rb") as f_inv:
        response = client.post(
            "/upload",
            files={"invoice": ("commercial_invoice.pdf", f_inv, "application/pdf")},
            data={"shipment_id": "test_upload_valid"}
        )
    assert response.status_code == 200
    data = response.json()
    assert data["shipment_id"] == "test_upload_valid"
    assert "invoice" in data["files_uploaded"]

# ==========================================
# 2. Invalid File Upload Test
# ==========================================
def test_invalid_file_upload():
    # Attempt to upload a .txt file
    fake_txt = io.BytesIO(b"This is not a PDF file.")
    response = client.post(
        "/upload",
        files={"invoice": ("malicious.txt", fake_txt, "text/plain")},
        data={"shipment_id": "test_upload_invalid"}
    )
    assert response.status_code == 400
    assert "Invalid file extension" in response.json()["detail"]

# ==========================================
# 3. Gemini Extraction with Mocked Response Test
# ==========================================
def test_gemini_extraction_mocked():
    mock_gemini_payload = {
        "invoice_number": "INV-MOCK-001",
        "invoice_date": "2026-11-29",
        "shipper": {"name": "Shenzhen Mock Tech Ltd"},
        "consignee": {"name": "Detroit Auto Imports Inc"},
        "incoterm": "FOB",
        "currency": "USD",
        "total_amount": 50000.0,
        "total_gross_weight_kg": 1240.0,
        "total_net_weight_kg": 1150.0,
        "line_items": [
            {
                "item_number": 1,
                "description": "Electronic control unit",
                "quantity": 100.0,
                "unit_price": 500.0,
                "total_value": 50000.0
            }
        ]
    }

    with patch("backend.app.gemini_client.gemini_client.is_configured", return_value=True):
        with patch("backend.app.gemini_client.gemini_client.generate_structured", return_value=mock_gemini_payload):
            fake_pdf = Path(settings.BASE_DIR / "synthetic_docs" / "shipment_001_discrepancy" / "commercial_invoice.pdf")
            extracted = DocumentExtractor.extract_commercial_invoice(fake_pdf)
            assert extracted.invoice_number == "INV-MOCK-001"
            assert extracted.shipper.name == "Shenzhen Mock Tech Ltd"
            assert extracted.total_gross_weight_kg == 1240.0
            assert extracted.extraction_confidence == 0.95

# ==========================================
# 4. Pydantic Validation Test
# ==========================================
def test_pydantic_schema_validation():
    # Ensure invalid types raise validation errors
    with pytest.raises(Exception):
        CommercialInvoiceData(
            invoice_number="INV-123",
            total_amount="NOT_A_NUMBER"  # Should fail float validation
        )

# ==========================================
# 5. Weight Discrepancy Detection Test
# ==========================================
def test_weight_discrepancy_detection():
    # 1,240 kg on Invoice vs 1,420 kg on Packing List
    extracted = ShipmentExtractedData(
        shipment_id="test_mismatch",
        commercial_invoice=CommercialInvoiceData(
            invoice_number="INV-001",
            total_gross_weight_kg=1240.0,
            line_items=[LineItem(description="Electronic control unit", quantity=100.0)]
        ),
        packing_list=PackingListData(
            packing_list_number="PL-001",
            total_gross_weight_kg=1420.0,
            total_quantity=100.0,
            packages=[PackageItem(item_description="Electronic control unit", quantity=100.0)]
        ),
        bill_of_lading=BillOfLadingData(
            bl_number="BL-001",
            declared_gross_weight_kg=1240.0,
            declared_quantity=100.0,
            goods_description="Electronic control unit"
        )
    )

    report = DocumentAuditor.audit_shipment(extracted)
    assert report.has_discrepancies is True
    assert report.critical_count >= 1

    weight_disc = next((d for d in report.items if d.field_name == "Gross Weight"), None)
    assert weight_disc is not None
    assert weight_disc.severity == DiscrepancySeverity.HIGH
    assert ("1,240" in weight_disc.invoice_value) or ("1240" in weight_disc.invoice_value)
    assert ("1,420" in weight_disc.packing_list_value) or ("1420" in weight_disc.packing_list_value)
    assert "180" in weight_disc.explanation

# ==========================================
# 6. Matching Document Detection Test
# ==========================================
def test_matching_clean_document_detection():
    # Clean scenario: all gross weights are identical (1,420 kg)
    extracted = ShipmentExtractedData(
        shipment_id="test_clean",
        commercial_invoice=CommercialInvoiceData(
            invoice_number="INV-CLEAN",
            shipper=PartyInfo(name="Global Exporters Ltd"),
            consignee=PartyInfo(name="Premier Importers Inc"),
            country_of_origin="Germany",
            incoterm="FOB",
            currency="USD",
            total_gross_weight_kg=1420.0,
            total_net_weight_kg=1150.0,
            line_items=[LineItem(description="Electronic control unit", quantity=100.0, total_value=45000.0)]
        ),
        packing_list=PackingListData(
            packing_list_number="PL-CLEAN",
            shipper=PartyInfo(name="Global Exporters Ltd"),
            consignee=PartyInfo(name="Premier Importers Inc"),
            country_of_origin="Germany",
            incoterm="FOB",
            currency="USD",
            total_gross_weight_kg=1420.0,
            total_net_weight_kg=1150.0,
            total_quantity=100.0,
            packages=[PackageItem(item_description="Electronic control unit", quantity=100.0)]
        ),
        bill_of_lading=BillOfLadingData(
            bl_number="BL-CLEAN",
            shipper=PartyInfo(name="Global Exporters Ltd"),
            consignee=PartyInfo(name="Premier Importers Inc"),
            country_of_origin="Germany",
            incoterm="FOB",
            currency="USD",
            declared_gross_weight_kg=1420.0,
            declared_net_weight_kg=1150.0,
            declared_quantity=100.0,
            goods_description="Electronic control unit"
        )
    )

    report = DocumentAuditor.audit_shipment(extracted)
    assert report.has_discrepancies is False
    assert len(report.items) == 0
    assert "PASSED" in report.audit_summary

# ==========================================
# 7. Missing Information Handled Gracefully
# ==========================================
def test_missing_information_handling():
    # Invoice without weights or parties
    inv = CommercialInvoiceData(invoice_number="INV-EMPTY")
    assert inv.total_gross_weight_kg is None
    assert inv.shipper is None
    assert inv.line_items == []

# ==========================================
# 8. HS Code Classification Test
# ==========================================
def test_hs_code_classification():
    result = hs_classifier.classify_product(
        shipment_id="test_hs",
        product_description="Electronic control unit for automotive steering system"
    )
    assert result.suggested_code.startswith("8537")
    assert result.confidence_score >= 0.70
    assert len(result.reasoning) > 10
    assert len(result.alternative_candidates) > 0

# ==========================================
# 9. Sanctions Screening Fuzzy Matching Test
# ==========================================
def test_sanctions_fuzzy_matching():
    # Test entity closely resembling "Bad Actors Shipping & Freight Ltd"
    suspicious_shipper = PartyInfo(name="Bad Actors Shipping Ltd", country="CY")
    clean_consignee = PartyInfo(name="Apex Global Automotive Systems Inc", country="US")

    res = sanctions_checker.screen_parties("test_sanct", suspicious_shipper, clean_consignee)
    assert res.is_cleared is False
    assert res.total_hits >= 1
    assert len(res.shipper_hits) >= 1
    hit = res.shipper_hits[0]
    assert hit.similarity_score >= 85.0
    assert "Bad Actors" in hit.matched_entity
    assert hit.requires_human_review is True

# ==========================================
# 10. Human Approval Flow Test
# ==========================================
def test_human_approval_flow():
    shipment_id = "test_hitl_approval"
    save_shipment({
        "shipment_id": shipment_id,
        "status": "AWAITING_APPROVAL",
        "current_node": "Human Approval",
        "extracted_data": {
            "shipment_id": shipment_id,
            "commercial_invoice": {
                "invoice_number": "INV-APP-1",
                "total_gross_weight_kg": 1420.0,
                "currency": "USD",
                "line_items": [{"description": "Electronic control unit", "quantity": 100.0, "total_value": 45000.0}]
            }
        }
    })

    decision = {
        "decision": "APPROVED",
        "reviewer_name": "Marcus Vance, Licensed Broker",
        "notes": "Verified weight alignment and supplier certificate.",
        "selected_hs_code": "8537.10"
    }

    final_state = TradeComplianceAgent.resume_with_human_decision(shipment_id, decision)
    assert final_state["status"] == "APPROVED"
    assert final_state["customs_xml"] is not None

    shipment = get_shipment(shipment_id)
    assert shipment["status"] == "APPROVED"
    assert shipment["approval_record"]["reviewer_name"] == "Marcus Vance, Licensed Broker"

# ==========================================
# 11. Rejected Shipment Test
# ==========================================
def test_rejected_shipment():
    shipment_id = "test_rejection"
    save_shipment({
        "shipment_id": shipment_id,
        "status": "AWAITING_APPROVAL",
        "extracted_data": {"shipment_id": shipment_id}
    })

    decision = {
        "decision": "REJECTED",
        "reviewer_name": "Marcus Vance",
        "notes": "Unresolved sanctions alert on carrier."
    }

    final_state = TradeComplianceAgent.resume_with_human_decision(shipment_id, decision)
    assert final_state["status"] == "REJECTED"
    assert final_state.get("customs_xml") is None

    shipment = get_shipment(shipment_id)
    assert shipment["status"] == "REJECTED"
    assert shipment["customs_xml"] is None

# ==========================================
# 12. XML Generation Valid Test
# ==========================================
def test_xml_generation_valid():
    extracted = ShipmentExtractedData(
        shipment_id="test_xml_gen",
        commercial_invoice=CommercialInvoiceData(
            invoice_number="INV-2026-999",
            currency="USD",
            total_amount=45000.0,
            shipper=PartyInfo(name="Shenzhen Exporters"),
            consignee=PartyInfo(name="Detroit Motors"),
            line_items=[LineItem(description="Electronic control unit", quantity=100.0)]
        )
    )

    xml_res = EDIGenerator.generate_customs_declaration(
        shipment_id="test_xml_gen",
        extracted=extracted,
        approved_hs_code="8537.10",
        reviewer_name="Agent Tester",
        override_weight_kg=1420.0
    )

    assert "<?xml" in xml_res.xml_content
    assert "<WCOCustomsDeclaration" in xml_res.xml_content
    assert "<TariffClassificationCode>853710</TariffClassificationCode>" in xml_res.xml_content
    assert "<GrossMassMeasure unitCode=\"KGM\">1420.00</GrossMassMeasure>" in xml_res.xml_content

# ==========================================
# 13. XML Generation Without Approval Blocked Test
# ==========================================
def test_xml_generation_without_approval_blocked():
    unapproved_id = "test_unapproved_block"
    save_shipment({
        "shipment_id": unapproved_id,
        "status": "AWAITING_APPROVAL",
        "approval_record": None  # NOT APPROVED!
    })

    response = client.post("/generate-xml", data={"shipment_id": unapproved_id})
    assert response.status_code == 403
    assert "Human broker approval is mandatory" in response.json()["detail"]

# ==========================================
# 14. API Endpoints Test
# ==========================================
def test_api_endpoints():
    # 1. GET /health
    r_health = client.get("/health")
    assert r_health.status_code == 200
    assert r_health.json()["status"] == "HEALTHY"

    # 2. GET /shipments
    r_shipments = client.get("/shipments")
    assert r_shipments.status_code == 200
    assert isinstance(r_shipments.json(), list)

    # 3. POST /demo/load-preset
    r_demo = client.post("/demo/load-preset", data={"preset": "DEMO_A_ERROR"})
    assert r_demo.status_code == 200
    assert "shp_demo_a_error" in r_demo.json()["shipment_id"]

    # 4. GET /shipments/{id}
    r_detail = client.get(f"/shipments/{r_demo.json()['shipment_id']}")
    assert r_detail.status_code == 200
    assert r_detail.json()["shipment_id"] == "shp_demo_a_error"


# ==========================================
# 15. Supabase Persistence Adapter Test (Mocked PostgREST)
# ==========================================
def test_supabase_database_adapter_mocked(monkeypatch):
    import backend.app.database as db

    store = {"shipments": {}, "audit_logs": []}

    class FakeResp:
        def __init__(self, payload):
            self._payload = payload

        def json(self):
            return self._payload

    def fake_request(method, table, *, params=None, json_body=None, prefer=None):
        if table == "shipments":
            if method == "PATCH":
                sid = params["shipment_id"].removeprefix("eq.")
                if sid in store["shipments"]:
                    store["shipments"][sid].update(json_body)
                    return FakeResp([store["shipments"][sid]])
                return FakeResp([])
            if method == "POST":
                sid = json_body["shipment_id"]
                store["shipments"][sid] = dict(json_body)
                return FakeResp([])
            if method == "GET":
                if params and "shipment_id" in params:
                    sid = params["shipment_id"].removeprefix("eq.")
                    row = store["shipments"].get(sid)
                    return FakeResp([row] if row else [])
                return FakeResp(list(store["shipments"].values()))
            if method == "DELETE":
                sid = params["shipment_id"].removeprefix("eq.")
                remaining_logs = [l for l in store["audit_logs"] if l["shipment_id"] == sid]
                assert remaining_logs == [], "audit_logs must be deleted before shipments for FK safety"
                removed = store["shipments"].pop(sid, None)
                return FakeResp([removed] if removed else [])
        elif table == "audit_logs":
            if method == "POST":
                store["audit_logs"].append(dict(json_body))
                return FakeResp([])
            if method == "GET":
                sid = params["shipment_id"].removeprefix("eq.")
                return FakeResp([l for l in store["audit_logs"] if l["shipment_id"] == sid])
            if method == "DELETE":
                sid = params["shipment_id"].removeprefix("eq.")
                store["audit_logs"] = [l for l in store["audit_logs"] if l["shipment_id"] != sid]
                return FakeResp([])
        raise AssertionError(f"Unexpected call: {method} {table}")

    monkeypatch.setattr(db, "is_supabase_active", lambda: True)
    monkeypatch.setattr(db, "_supabase_request", fake_request)

    assert db.get_storage_backend() == "supabase"

    db.save_shipment({
        "shipment_id": "shp_sb_1",
        "status": "INGESTED",
        "files": {"invoice": "inv.pdf"},
    })
    db.save_shipment({
        "shipment_id": "shp_sb_1",
        "customs_xml": "<xml/>",
    })
    loaded = db.get_shipment("shp_sb_1")
    assert loaded["files"] == {"invoice": "inv.pdf"}
    assert loaded["customs_xml"] == "<xml/>"
    assert loaded["status"] == "INGESTED"

    db.add_audit_log({
        "id": "log_1",
        "shipment_id": "shp_sb_1",
        "timestamp": "2026-11-29T14:00:00Z",
        "action": "CREATED",
        "agent": "System",
        "description": "Created test shipment",
        "metadata": {"source": "unit_test"},
    })
    logs = db.get_audit_logs("shp_sb_1")
    assert len(logs) == 1
    assert logs[0]["metadata"] == {"source": "unit_test"}

    summaries = db.list_shipments()
    assert len(summaries) == 1
    assert summaries[0]["has_xml"] is True

    assert db.delete_shipment("shp_sb_1") is True
    assert db.get_shipment("shp_sb_1") is None
    assert db.get_audit_logs("shp_sb_1") == []


# ==========================================
# 16. POST /approve JSON Endpoint & Demo Reset Test
# ==========================================
def test_approve_endpoint_json_and_demo_reset():
    # Load Demo A
    r_demo = client.post("/demo/load-preset", data={"preset": "DEMO_A_ERROR"})
    assert r_demo.status_code == 200
    sid = r_demo.json()["shipment_id"]

    # Approve via POST /approve?shipment_id=... with JSON payload (matching frontend api.js)
    r_approve = client.post(
        f"/approve?shipment_id={sid}",
        json={
            "decision": "APPROVED",
            "reviewer_name": "Marcus Vance, Licensed Customs Broker",
            "reviewer_role": "Licensed Customs Broker",
            "notes": "Verified scale ticket",
            "selected_hs_code": "8537.10",
            "override_gross_weight_kg": 1420.0,
        },
    )
    assert r_approve.status_code == 200
    body = r_approve.json()
    assert body["status"] == "APPROVED"
    assert body["has_xml"] is True

    # Reloading Demo A must reset approval_record and customs_xml cleanly
    r_reload = client.post("/demo/load-preset", data={"preset": "DEMO_A_ERROR"})
    assert r_reload.status_code == 200
    detail = client.get(f"/shipments/{sid}").json()
    assert detail["status"] == "AWAITING_APPROVAL"
    assert detail["approval_record"] is None
    assert detail["customs_xml"] is None

    # Unknown shipment returns 404 instead of 500
    r_missing = client.post(
        "/approve?shipment_id=shp_does_not_exist",
        json={"decision": "APPROVED", "reviewer_name": "Tester"},
    )
    assert r_missing.status_code == 404

    r_resume_missing = client.post(
        "/workflow/resume",
        data={
            "shipment_id": "shp_does_not_exist",
            "decision": "APPROVED",
            "reviewer_name": "Tester",
        },
    )
    assert r_resume_missing.status_code == 404


# ==========================================
# 17. Offline Synthetic PDF Parsing Accuracy Test
# ==========================================
def test_offline_demo_extraction_and_clean_audit():
    # Clean dossier must produce 0 false-positive discrepancies offline
    r_clean = client.post("/demo/load-preset", data={"preset": "DEMO_B_CLEAN"})
    assert r_clean.status_code == 200
    clean_state = r_clean.json()["state"]
    assert clean_state["audit_report"]["total_discrepancies"] == 0
    inv_clean = clean_state["extracted_data"]["commercial_invoice"]
    assert inv_clean["invoice_number"] == "INV-2026-4401"
    assert "Bavaria Precision Instruments" in inv_clean["shipper"]["name"]
    assert inv_clean["country_of_origin"] == "Germany"
    assert inv_clean["line_items"][0]["hs_code_declared"] == "8537.10.90"

    # Error dossier must report only the 180 kg Gross Weight discrepancy
    r_err = client.post("/demo/load-preset", data={"preset": "DEMO_A_ERROR"})
    assert r_err.status_code == 200
    err_items = r_err.json()["state"]["audit_report"]["items"]
    assert len(err_items) == 1
    assert err_items[0]["field_name"] == "Gross Weight"
