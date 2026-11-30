from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# ==========================================
# Enums
# ==========================================

class DocumentType(str, Enum):
    COMMERCIAL_INVOICE = "COMMERCIAL_INVOICE"
    PACKING_LIST = "PACKING_LIST"
    BILL_OF_LADING = "BILL_OF_LADING"

class DiscrepancySeverity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class ApprovalStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    CORRECTION_REQUESTED = "CORRECTION_REQUESTED"

class NodeExecutionStatus(str, Enum):
    PENDING = "Pending"
    PROCESSING = "Processing"
    COMPLETED = "Completed"
    NEEDS_REVIEW = "Needs Review"
    FAILED = "Failed"

# ==========================================
# Extraction Schemas
# ==========================================

class PartyInfo(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    tax_id: Optional[str] = None
    country: Optional[str] = None

class LineItem(BaseModel):
    item_number: Optional[int] = None
    description: Optional[str] = None
    hs_code_declared: Optional[str] = None
    quantity: Optional[float] = None
    unit_of_measure: Optional[str] = None
    unit_price: Optional[float] = None
    total_value: Optional[float] = None
    country_of_origin: Optional[str] = None
    net_weight_kg: Optional[float] = None
    gross_weight_kg: Optional[float] = None

class CommercialInvoiceData(BaseModel):
    document_type: DocumentType = DocumentType.COMMERCIAL_INVOICE
    invoice_number: Optional[str] = None
    invoice_date: Optional[str] = None
    shipper: Optional[PartyInfo] = None
    consignee: Optional[PartyInfo] = None
    country_of_origin: Optional[str] = None
    destination_country: Optional[str] = None
    incoterm: Optional[str] = None
    currency: Optional[str] = None
    line_items: List[LineItem] = Field(default_factory=list)
    total_amount: Optional[float] = None
    payment_terms: Optional[str] = None
    total_net_weight_kg: Optional[float] = None
    total_gross_weight_kg: Optional[float] = None
    extraction_confidence: Optional[float] = 1.0
    extraction_warnings: List[str] = Field(default_factory=list)
    source_document: Optional[str] = None
    page_number: Optional[int] = 1

class PackageItem(BaseModel):
    package_number: Optional[str] = None
    package_type: Optional[str] = None
    item_description: Optional[str] = None
    quantity: Optional[float] = None
    unit_of_measure: Optional[str] = None
    net_weight_kg: Optional[float] = None
    gross_weight_kg: Optional[float] = None
    dimensions_cm: Optional[str] = None

class PackingListData(BaseModel):
    document_type: DocumentType = DocumentType.PACKING_LIST
    packing_list_number: Optional[str] = None
    invoice_reference: Optional[str] = None
    shipper: Optional[PartyInfo] = None
    consignee: Optional[PartyInfo] = None
    country_of_origin: Optional[str] = None
    destination_country: Optional[str] = None
    incoterm: Optional[str] = None
    currency: Optional[str] = None
    packages: List[PackageItem] = Field(default_factory=list)
    total_packages: Optional[int] = None
    total_quantity: Optional[float] = None
    total_net_weight_kg: Optional[float] = None
    total_gross_weight_kg: Optional[float] = None
    total_volume_cbm: Optional[float] = None
    extraction_confidence: Optional[float] = 1.0
    extraction_warnings: List[str] = Field(default_factory=list)
    source_document: Optional[str] = None
    page_number: Optional[int] = 1

class BillOfLadingData(BaseModel):
    document_type: DocumentType = DocumentType.BILL_OF_LADING
    bl_number: Optional[str] = None
    carrier_name: Optional[str] = None
    shipper: Optional[PartyInfo] = None
    consignee: Optional[PartyInfo] = None
    notify_party: Optional[PartyInfo] = None
    vessel_name: Optional[str] = None
    voyage_number: Optional[str] = None
    port_of_loading: Optional[str] = None
    port_of_discharge: Optional[str] = None
    country_of_origin: Optional[str] = None
    destination_country: Optional[str] = None
    incoterm: Optional[str] = None
    currency: Optional[str] = None
    container_numbers: List[str] = Field(default_factory=list)
    goods_description: Optional[str] = None
    declared_quantity: Optional[float] = None
    declared_net_weight_kg: Optional[float] = None
    declared_gross_weight_kg: Optional[float] = None
    declared_volume_cbm: Optional[float] = None
    freight_terms: Optional[str] = None
    extraction_confidence: Optional[float] = 1.0
    extraction_warnings: List[str] = Field(default_factory=list)
    source_document: Optional[str] = None
    page_number: Optional[int] = 1

class ShipmentExtractedData(BaseModel):
    shipment_id: str
    commercial_invoice: Optional[CommercialInvoiceData] = None
    packing_list: Optional[PackingListData] = None
    bill_of_lading: Optional[BillOfLadingData] = None
    overall_confidence: float = 1.0
    warnings: List[str] = Field(default_factory=list)

# ==========================================
# Discrepancy Schemas
# ==========================================

class DiscrepancyItem(BaseModel):
    id: str
    field_name: str
    invoice_value: Optional[str] = None
    packing_list_value: Optional[str] = None
    bill_of_lading_value: Optional[str] = None
    explanation: str
    severity: DiscrepancySeverity
    source_documents: List[str] = Field(default_factory=list)
    source_pages: List[int] = Field(default_factory=list)
    suggested_action: Optional[str] = None

class AuditReport(BaseModel):
    shipment_id: str
    has_discrepancies: bool
    total_discrepancies: int
    critical_count: int
    items: List[DiscrepancyItem] = Field(default_factory=list)
    audit_summary: str

# ==========================================
# HS Classification Schemas
# ==========================================

class HSCandidate(BaseModel):
    hs_code: str
    description: str
    confidence_score: float
    reasoning: str
    supporting_reference: str
    is_best_match: bool = False
    requires_human_review: bool = False

class HSClassificationResult(BaseModel):
    shipment_id: str
    product_description: str
    declared_code: Optional[str] = None
    suggested_code: str
    confidence_score: float
    reasoning: str
    supporting_reference: str
    alternative_candidates: List[HSCandidate] = Field(default_factory=list)
    requires_human_review: bool = False
    classification_source: str = "Curated WCO 6-Digit Tariff Knowledge Base + Gemini Reasoning"

# ==========================================
# Sanctions Screening Schemas
# ==========================================

class SanctionsHit(BaseModel):
    entity_name_screened: str
    role: str  # "Shipper" or "Consignee"
    matched_entity: str
    similarity_score: float
    program: str
    reference_source: str
    reason: str
    is_potential_match: bool = True
    requires_human_review: bool = True

class SanctionsScreeningResult(BaseModel):
    shipment_id: str
    is_cleared: bool
    total_hits: int
    shipper_screened: Optional[str] = None
    shipper_hits: List[SanctionsHit] = Field(default_factory=list)
    consignee_screened: Optional[str] = None
    consignee_hits: List[SanctionsHit] = Field(default_factory=list)
    embargo_warnings: List[str] = Field(default_factory=list)
    screening_notice: str = (
        "DEMONSTRATION AND HACKATHON TEST DATA ONLY. "
        "Fuzzy name matches indicate potential risk and must be manually verified by a compliance officer."
    )

# ==========================================
# Human Approval & Workflow Schemas
# ==========================================

class ApprovalDecisionRequest(BaseModel):
    decision: ApprovalStatus  # APPROVED, REJECTED, CORRECTION_REQUESTED
    reviewer_name: str
    reviewer_role: Optional[str] = "Licensed Customs Broker"
    notes: Optional[str] = None
    selected_hs_code: Optional[str] = None
    override_gross_weight_kg: Optional[float] = None

class ApprovalRecord(BaseModel):
    shipment_id: str
    status: ApprovalStatus
    reviewer_name: str
    reviewer_role: str
    timestamp: str
    notes: Optional[str] = None
    selected_hs_code: Optional[str] = None
    override_gross_weight_kg: Optional[float] = None

class AgentWorkflowNode(BaseModel):
    id: str
    name: str
    status: NodeExecutionStatus
    details: Optional[str] = None
    timestamp: Optional[str] = None

class WorkflowStateResponse(BaseModel):
    shipment_id: str
    current_node: str
    overall_status: str  # "PROCESSING", "AWAITING_APPROVAL", "APPROVED", "REJECTED", "COMPLETED"
    nodes: List[AgentWorkflowNode] = Field(default_factory=list)
    extracted_data: Optional[ShipmentExtractedData] = None
    audit_report: Optional[AuditReport] = None
    hs_result: Optional[HSClassificationResult] = None
    sanctions_result: Optional[SanctionsScreeningResult] = None
    approval_record: Optional[ApprovalRecord] = None
    customs_xml: Optional[str] = None

# ==========================================
# EDI / XML Declaration Schemas
# ==========================================

class XMLGenerationResult(BaseModel):
    shipment_id: str
    declaration_number: str
    xml_content: str
    generated_at: str
    approved_by: str
    status: str = "READY_FOR_PREVIEW"
    notice: str = "DEMONSTRATION XML FORMAT. NOT AN OFFICIAL CUSTOMS FILING SUBMISSION."

# ==========================================
# Audit Trail Schemas
# ==========================================

class AuditLogEntry(BaseModel):
    id: str
    shipment_id: str
    timestamp: str
    action: str
    agent: str
    description: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

# ==========================================
# Shipment Summary for Dashboard
# ==========================================

class ShipmentSummary(BaseModel):
    shipment_id: str
    created_at: str
    status: str
    product_description: Optional[str] = None
    shipper_name: Optional[str] = None
    consignee_name: Optional[str] = None
    discrepancy_count: int = 0
    risk_level: str = "LOW"
    approval_status: ApprovalStatus = ApprovalStatus.PENDING
    has_xml: bool = False

# ==========================================
# Real-Time Platform Auth & Entity Schemas
# ==========================================

class UserLoginRequest(BaseModel):
    identifier: str
    password: str
    rememberMe: Optional[bool] = True

class UserPayload(BaseModel):
    id: Optional[str] = None
    email: str
    password: Optional[str] = None
    name: str
    role: str
    department: Optional[str] = None
    jobTitle: Optional[str] = None
    phone: Optional[str] = ""
    company: Optional[str] = ""
    address: Optional[str] = ""
    employeeId: Optional[str] = None
    active: Optional[bool] = True
    permissions: Optional[List[str]] = Field(default_factory=list)

class DeliveryRequestPayload(BaseModel):
    id: Optional[str] = None
    customerId: Optional[str] = None
    customerName: str
    customerEmail: str
    customerPhone: Optional[str] = ""
    company: Optional[str] = ""
    pickup: Dict[str, Any] = Field(default_factory=dict)
    recipient: Dict[str, Any] = Field(default_factory=dict)
    packageInfo: Dict[str, Any] = Field(default_factory=dict)
    supportingDocs: List[str] = Field(default_factory=list)
    status: Optional[str] = "Request Submitted"
    assignedDepartment: Optional[str] = None
    assignedStaffId: Optional[str] = None
    linkedShipmentId: Optional[str] = None
    notes: Optional[str] = ""

class AuditLogPayload(BaseModel):
    id: Optional[str] = None
    shipment_id: Optional[str] = None
    action: str
    actor: Optional[str] = "System"
    role: Optional[str] = "ADMIN"
    category: Optional[str] = "SYSTEM"
    entityId: Optional[str] = None
    description: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

