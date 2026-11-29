import logging
from typing import Dict, Any, Optional, List, TypedDict
from datetime import datetime, timezone
from langgraph.graph import StateGraph, START, END
from backend.app.schema import (
    ShipmentExtractedData,
    AuditReport,
    HSClassificationResult,
    SanctionsScreeningResult,
    ApprovalRecord,
    ApprovalStatus,
    NodeExecutionStatus,
    AgentWorkflowNode
)
from backend.app.auditor import DocumentAuditor
from backend.app.hs_classifier import hs_classifier
from backend.app.sanctions import sanctions_checker
from backend.app.edi_generator import EDIGenerator
from backend.app.audit_logger import AuditLogger
from backend.app.database import save_shipment, get_shipment

logger = logging.getLogger(__name__)

# ==========================================
# LangGraph Workflow State
# ==========================================

class ComplianceAgentState(TypedDict, total=False):
    shipment_id: str
    status: str
    current_node: str
    overall_risk_score: str
    nodes_status: Dict[str, Dict[str, Any]]
    extracted_data: Dict[str, Any]
    audit_report: Dict[str, Any]
    hs_result: Dict[str, Any]
    sanctions_result: Dict[str, Any]
    human_decision: Optional[Dict[str, Any]]
    customs_xml: Optional[str]
    error_message: Optional[str]

# ==========================================
# Agent Workflow Nodes
# ==========================================

def node_document_auditor(state: ComplianceAgentState) -> ComplianceAgentState:
    shipment_id = state["shipment_id"]
    logger.info(f"[{shipment_id}] Running Document Auditor node...")
    
    extracted_dict = state.get("extracted_data", {})
    extracted_obj = ShipmentExtractedData(**extracted_dict)

    audit_report = DocumentAuditor.audit_shipment(extracted_obj)
    
    AuditLogger.log(
        shipment_id=shipment_id,
        action="DOCUMENT_AUDIT_COMPLETED",
        agent="Document Auditor",
        description=f"Audited cross-document alignment: {len(audit_report.items)} discrepancy(ies) detected.",
        metadata={"discrepancies": len(audit_report.items), "critical": audit_report.critical_count}
    )

    nodes = state.get("nodes_status", {})
    nodes["Document Auditor"] = {
        "status": NodeExecutionStatus.COMPLETED.value if not audit_report.has_discrepancies else NodeExecutionStatus.NEEDS_REVIEW.value,
        "details": f"{len(audit_report.items)} discrepancy(ies) identified" if audit_report.has_discrepancies else "100% matched"
    }

    return {
        **state,
        "current_node": "HS Classifier & Sanctions",
        "audit_report": audit_report.model_dump(),
        "nodes_status": nodes
    }

def node_hs_classifier(state: ComplianceAgentState) -> ComplianceAgentState:
    shipment_id = state["shipment_id"]
    logger.info(f"[{shipment_id}] Running HS Classifier node...")

    extracted_dict = state.get("extracted_data", {})
    extracted_obj = ShipmentExtractedData(**extracted_dict)

    # Determine product description from invoice or packing list
    inv = extracted_obj.commercial_invoice
    pl = extracted_obj.packing_list
    desc = (inv.line_items[0].description if inv and inv.line_items else None) or (pl.packages[0].item_description if pl and pl.packages else "Commercial Merchandise")
    declared_code = inv.line_items[0].hs_code_declared if (inv and inv.line_items) else None

    hs_result = hs_classifier.classify_product(
        shipment_id=shipment_id,
        product_description=desc or "Unspecified Goods",
        declared_code=declared_code
    )

    AuditLogger.log(
        shipment_id=shipment_id,
        action="HS_CLASSIFICATION_COMPLETED",
        agent="HS Classifier",
        description=f"Recommended HS code {hs_result.suggested_code} (confidence: {int(hs_result.confidence_score * 100)}%).",
        metadata={"suggested_code": hs_result.suggested_code, "confidence": hs_result.confidence_score}
    )

    nodes = state.get("nodes_status", {})
    nodes["HS Classifier"] = {
        "status": NodeExecutionStatus.COMPLETED.value if not hs_result.requires_human_review else NodeExecutionStatus.NEEDS_REVIEW.value,
        "details": f"Suggested: {hs_result.suggested_code} ({int(hs_result.confidence_score * 100)}% conf)"
    }

    return {
        **state,
        "hs_result": hs_result.model_dump(),
        "nodes_status": nodes
    }

def node_sanctions_checker(state: ComplianceAgentState) -> ComplianceAgentState:
    shipment_id = state["shipment_id"]
    logger.info(f"[{shipment_id}] Running Sanctions Checker node...")

    extracted_dict = state.get("extracted_data", {})
    extracted_obj = ShipmentExtractedData(**extracted_dict)

    shipper = extracted_obj.commercial_invoice.shipper if extracted_obj.commercial_invoice else None
    consignee = extracted_obj.commercial_invoice.consignee if extracted_obj.commercial_invoice else None

    sanctions_res = sanctions_checker.screen_parties(
        shipment_id=shipment_id,
        shipper=shipper,
        consignee=consignee
    )

    AuditLogger.log(
        shipment_id=shipment_id,
        action="SANCTIONS_SCREENING_COMPLETED",
        agent="Sanctions Checker",
        description=f"Screened entities against demo test data: {sanctions_res.total_hits} risk hit(s) found.",
        metadata={"hits": sanctions_res.total_hits, "cleared": sanctions_res.is_cleared}
    )

    nodes = state.get("nodes_status", {})
    nodes["Sanctions Checker"] = {
        "status": NodeExecutionStatus.COMPLETED.value if sanctions_res.is_cleared else NodeExecutionStatus.NEEDS_REVIEW.value,
        "details": "Parties Cleared" if sanctions_res.is_cleared else f"{sanctions_res.total_hits} Potential Match(es)"
    }

    return {
        **state,
        "sanctions_result": sanctions_res.model_dump(),
        "nodes_status": nodes
    }

def node_compliance_decision(state: ComplianceAgentState) -> ComplianceAgentState:
    shipment_id = state["shipment_id"]
    logger.info(f"[{shipment_id}] Aggregating Compliance Decision...")

    audit_rep = state.get("audit_report", {})
    hs_res = state.get("hs_result", {})
    sanct_res = state.get("sanctions_result", {})

    disc_count = audit_rep.get("total_discrepancies", 0)
    crit_count = audit_rep.get("critical_count", 0)
    sanctions_hits = sanct_res.get("total_hits", 0)
    hs_review = hs_res.get("requires_human_review", False)

    if sanctions_hits > 0 or crit_count > 0:
        overall_risk = "CRITICAL"
    elif disc_count > 0 or hs_review:
        overall_risk = "MEDIUM"
    else:
        overall_risk = "LOW"

    AuditLogger.log(
        shipment_id=shipment_id,
        action="COMPLIANCE_EVALUATION_DONE",
        agent="Compliance Decision",
        description=f"Shipment risk classified as {overall_risk}. Routed to Human Approval gate.",
        metadata={"overall_risk": overall_risk, "awaiting_approval": True}
    )

    nodes = state.get("nodes_status", {})
    nodes["Human Approval"] = {
        "status": NodeExecutionStatus.NEEDS_REVIEW.value,
        "details": "Awaiting Licensed Broker Approval"
    }
    nodes["EDI Generation"] = {
        "status": NodeExecutionStatus.PENDING.value,
        "details": "Blocked until Human Approval"
    }

    return {
        **state,
        "current_node": "Human Approval",
        "status": "AWAITING_APPROVAL",
        "overall_risk_score": overall_risk,
        "nodes_status": nodes
    }

def node_edi_generator(state: ComplianceAgentState) -> ComplianceAgentState:
    shipment_id = state["shipment_id"]
    decision = state.get("human_decision", {})
    status_str = decision.get("decision", "REJECTED")

    if status_str != "APPROVED":
        logger.info(f"[{shipment_id}] Human decision is {status_str}. Bypassing EDI Generation.")
        nodes = state.get("nodes_status", {})
        nodes["EDI Generation"] = {
            "status": NodeExecutionStatus.FAILED.value if status_str == "REJECTED" else NodeExecutionStatus.PENDING.value,
            "details": f"Shipment {status_str}"
        }
        return {
            **state,
            "current_node": "Completed",
            "status": status_str,
            "nodes_status": nodes
        }

    logger.info(f"[{shipment_id}] Approval verified! Generating Customs Declaration XML...")

    extracted_dict = state.get("extracted_data", {})
    extracted_obj = ShipmentExtractedData(**extracted_dict)
    hs_code = decision.get("selected_hs_code") or state.get("hs_result", {}).get("suggested_code", "8537.10")
    reviewer = decision.get("reviewer_name", "Licensed Customs Broker")
    override_weight = decision.get("override_gross_weight_kg")

    xml_res = EDIGenerator.generate_customs_declaration(
        shipment_id=shipment_id,
        extracted=extracted_obj,
        approved_hs_code=hs_code,
        reviewer_name=reviewer,
        override_weight_kg=override_weight
    )

    nodes = state.get("nodes_status", {})
    nodes["EDI Generation"] = {
        "status": NodeExecutionStatus.COMPLETED.value,
        "details": f"Declaration {xml_res.declaration_number} Generated"
    }
    nodes["Human Approval"] = {
        "status": NodeExecutionStatus.COMPLETED.value,
        "details": f"Approved by {reviewer}"
    }

    return {
        **state,
        "current_node": "Completed",
        "status": "APPROVED",
        "customs_xml": xml_res.xml_content,
        "nodes_status": nodes
    }

# ==========================================
# LangGraph StateGraph Construction
# ==========================================

def build_compliance_workflow():
    workflow = StateGraph(ComplianceAgentState)

    # Add Nodes
    workflow.add_node("document_auditor", node_document_auditor)
    workflow.add_node("hs_classifier", node_hs_classifier)
    workflow.add_node("sanctions_checker", node_sanctions_checker)
    workflow.add_node("compliance_decision", node_compliance_decision)
    workflow.add_node("edi_generator", node_edi_generator)

    # Add Edges
    workflow.add_edge(START, "document_auditor")
    workflow.add_edge("document_auditor", "hs_classifier")
    workflow.add_edge("hs_classifier", "sanctions_checker")
    workflow.add_edge("sanctions_checker", "compliance_decision")
    
    # Notice: the pipeline halts at compliance_decision awaiting human decision,
    # and resumes to edi_generator via `resume_workflow`
    workflow.add_edge("compliance_decision", END)
    workflow.add_edge("edi_generator", END)

    return workflow.compile()

compiled_workflow = build_compliance_workflow()

# ==========================================
# Workflow Controller Engine
# ==========================================

class TradeComplianceAgent:
    @staticmethod
    def run_initial_pipeline(shipment_id: str, extracted_data: ShipmentExtractedData) -> Dict[str, Any]:
        """
        Executes pipeline from Ingestion -> Auditor -> HS Classifier -> Sanctions -> Compliance Decision.
        Pauses at Human Approval.
        """
        inv = extracted_data.commercial_invoice
        pl = extracted_data.packing_list
        desc = (inv.line_items[0].description if inv and inv.line_items else None) or (pl.packages[0].item_description if pl and pl.packages else "Commercial Merchandise")
        shipper = (inv.shipper.name if inv and inv.shipper else None) or "Global Exporters"
        consignee = (inv.consignee.name if inv and inv.consignee else None) or "Premier Importers"

        # Ensure parent shipment row exists before nodes append audit_logs (FK integrity in Postgres)
        if not get_shipment(shipment_id):
            save_shipment({
                "shipment_id": shipment_id,
                "status": "PROCESSING",
                "current_node": "Document Auditor",
                "product_description": desc,
                "shipper_name": shipper,
                "consignee_name": consignee,
            })

        initial_state: ComplianceAgentState = {
            "shipment_id": shipment_id,
            "status": "PROCESSING",
            "current_node": "Document Extraction",
            "overall_risk_score": "LOW",
            "nodes_status": {
                "Document Extraction": {"status": NodeExecutionStatus.COMPLETED.value, "details": "Structured JSON parsed"},
                "Document Auditor": {"status": NodeExecutionStatus.PROCESSING.value, "details": "Auditing discrepancies"},
                "HS Classifier": {"status": NodeExecutionStatus.PENDING.value, "details": "Waiting"},
                "Sanctions Checker": {"status": NodeExecutionStatus.PENDING.value, "details": "Waiting"},
                "Human Approval": {"status": NodeExecutionStatus.PENDING.value, "details": "Waiting"},
                "EDI Generation": {"status": NodeExecutionStatus.PENDING.value, "details": "Waiting"}
            },
            "extracted_data": extracted_data.model_dump(),
            "human_decision": None,
            "customs_xml": None
        }

        # Run pipeline up to human review gate
        final_state = compiled_workflow.invoke(initial_state)

        # Persist to database
        save_shipment({
            "shipment_id": shipment_id,
            "status": final_state.get("status", "AWAITING_APPROVAL"),
            "overall_risk_score": final_state.get("overall_risk_score", "LOW"),
            "current_node": final_state.get("current_node", "Human Approval"),
            "product_description": desc,
            "shipper_name": shipper,
            "consignee_name": consignee,
            "discrepancy_count": final_state.get("audit_report", {}).get("total_discrepancies", 0),
            "extracted_data": final_state.get("extracted_data"),
            "audit_report": final_state.get("audit_report"),
            "hs_result": final_state.get("hs_result"),
            "sanctions_result": final_state.get("sanctions_result"),
            "approval_record": None,
            "customs_xml": None
        })

        return final_state

    @staticmethod
    def resume_with_human_decision(
        shipment_id: str,
        decision_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Resumes the workflow after Human Approval/Rejection.
        If APPROVED, executes edi_generator and commits XML.
        """
        existing = get_shipment(shipment_id)
        if not existing:
            raise ValueError(f"Shipment {shipment_id} not found.")

        state: ComplianceAgentState = {
            "shipment_id": shipment_id,
            "status": "PROCESSING",
            "current_node": "EDI Generation",
            "overall_risk_score": existing.get("overall_risk_score", "LOW"),
            "extracted_data": existing.get("extracted_data"),
            "audit_report": existing.get("audit_report"),
            "hs_result": existing.get("hs_result"),
            "sanctions_result": existing.get("sanctions_result"),
            "human_decision": decision_data,
            "customs_xml": None,
            "nodes_status": {
                "Document Extraction": {"status": NodeExecutionStatus.COMPLETED.value, "details": "Structured JSON parsed"},
                "Document Auditor": {"status": NodeExecutionStatus.COMPLETED.value, "details": "Audit complete"},
                "HS Classifier": {"status": NodeExecutionStatus.COMPLETED.value, "details": "Classification evaluated"},
                "Sanctions Checker": {"status": NodeExecutionStatus.COMPLETED.value, "details": "Screening completed"},
                "Human Approval": {"status": NodeExecutionStatus.COMPLETED.value, "details": f"{decision_data.get('decision')} by {decision_data.get('reviewer_name')}"},
                "EDI Generation": {"status": NodeExecutionStatus.PROCESSING.value, "details": "Compiling XML"}
            }
        }

        # Run EDI node
        final_state = node_edi_generator(state)

        # Save approval record and result in database
        approval_record = {
            "shipment_id": shipment_id,
            "status": decision_data.get("decision"),
            "reviewer_name": decision_data.get("reviewer_name"),
            "reviewer_role": decision_data.get("reviewer_role", "Licensed Customs Broker"),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "notes": decision_data.get("notes"),
            "selected_hs_code": decision_data.get("selected_hs_code"),
            "override_gross_weight_kg": decision_data.get("override_gross_weight_kg")
        }

        save_shipment({
            "shipment_id": shipment_id,
            "status": final_state.get("status"),
            "current_node": final_state.get("current_node"),
            "approval_record": approval_record,
            "customs_xml": final_state.get("customs_xml")
        })

        AuditLogger.log(
            shipment_id=shipment_id,
            action=f"HUMAN_DECISION_{decision_data.get('decision')}",
            agent="Human Reviewer",
            description=f"Shipment was {decision_data.get('decision')} by {decision_data.get('reviewer_name')}. Notes: {decision_data.get('notes') or 'None'}",
            metadata=decision_data
        )

        return final_state
