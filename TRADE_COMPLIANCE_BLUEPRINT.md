# AI-Powered Trade Compliance & Customs Agent
## Technical Blueprint, System Architecture & Implementation Roadmap

> **Status:** Production-Ready Architectural Blueprint  
> **Target Audience:** Customs Brokers, Trade Compliance Officers, Hackathon Reviewers  
> **Author / Engineering Lead:** Trade Compliance AI Core Team  
> **Date:** November 2026  

---

## 1. Executive Summary & Product Scope

### 1.1 Product Mission
**"An AI-powered trade compliance assistant that transforms disparate, independently prepared shipping documents into a verified, explainable, and human-approved customs declaration."**

Traditional customs clearance is plagued by manual data re-keying across commercial invoices, packing lists, and bills of lading. Discrepancies (weight variances, quantity mismatches, descriptive discrepancies, sanctioned parties) routinely slip through, resulting in port delays, costly demurrage, and regulatory penalties.

Our system creates a **single deterministic + agentic verification loop**:
1. Ingests and extracts multi-format shipping documents using Google Gemini.
2. Performs strict mathematical and categorical cross-document triangulation via a deterministic Python auditor.
3. Retrieves evidence-backed Harmonized System (HS) code candidates.
4. Screens all involved parties against global sanctions lists (UN & OFAC).
5. Provides an explainable, visual discrepancy matrix with confidence indicators.
6. Enforces mandatory Human-in-the-Loop (HITL) approval before producing a standards-compliant Customs Declaration XML (WCO / CBP Form 7501 compatible).
7. Maintains an immutable audit trail for full regulatory defensibility.

---

### 1.2 Feature Prioritization Matrix

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FEATURE MATRIX (3-DAY MVP)                     │
├────────────────────────────────────────────────────────────────────────┤
│  P0 (Must-Have for Demo)          │  P1 (Should-Have Polish)           │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Tri-document PDF upload         │ • Visual LangGraph execution graph │
│   (Invoice, Packing List, BL)     │ • Extraction confidence score meter│
│ • Gemini structured extraction    │ • Inline discrepancy editor/fixer  │
│ • Cross-document triangulation    │ • Synthetic shipment generator     │
│   (weight, qty, value, parties)   │ • Real-time audit log timeline     │
│ • Explainable discrepancy card    │ • Side-by-side document PDF viewer │
│ • Curated HS Code candidate lookup│                                    │
│ • Fuzzy sanctions party screening │                                    │
│ • HITL approval gate (Approve/Reject)│                                 │
│ • Standards-compliant XML export  │                                    │
│ • Demo A (error) & Demo B (clean) │                                    │
├───────────────────────────────────┴────────────────────────────────────┤
│  P2 (Post-Hackathon / Future Roadmap)                                  │
├────────────────────────────────────────────────────────────────────────┤
│ • Direct customs single-window API integration (US ACE, EU ATLAS)      │
│ • Live OFAC SDN daily delta sync & full-text tariff vector database    │
│ • Enterprise ERP bi-directional sync (SAP GTS, CargoWise, Descartes)   │
│ • OCR bounding-box visual highlighting overlaid directly on PDFs       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Complete Technology Stack & Justification

| Layer | Technology | Version | Rationale & Trade-offs |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **React + Vite** | React 18.3+, Vite 5.x | Ultra-fast HMR, lightweight bundle size, instantaneous feedback loop for rapid 3-day hackathon iteration. |
| **Styling & Components**| **Tailwind CSS + Lucide Icons + Radix UI Primitives** | Tailwind v3.4+ | Clean, professional enterprise UI ("Palantir/Stripe for Customs"). No bulky component library setup; full accessibility and flexibility. |
| **State Management** | **TanStack Query (React Query) + Zustand** | v5.x | Zero-boilerplate server state synchronization, query caching, optimistic UI updates for approvals and document status. |
| **Backend API** | **FastAPI (Python)** | Python 3.11+, FastAPI 0.111+ | Native asynchronous handling, automatic OpenAPI/Swagger documentation, native high-performance Pydantic v2 data validation. |
| **AI / Multi-modal Engine** | **Google Gemini 2.5 Flash / Pro** via `google-genai` SDK | SDK v0.1+ | Native multi-page PDF document understanding without separate complex OCR pipelines; strict JSON schema enforcement via `response_mime_type="application/json"`. |
| **Agentic Workflow** | **LangGraph** | LangGraph 0.1+ | Deterministic cyclic graph with first-class **interrupt before** human-in-the-loop review nodes. Avoids unpredictable multi-agent chat chatter. |
| **Audit & Matching Logic** | **Deterministic Python + RapidFuzz** | RapidFuzz 3.8+ | C-optimized Levenshtein & token-set ratio fuzzy matching for party names/addresses; absolute deterministic arithmetic for weights, values, and quantities. |
| **Database & Persistence** | **SQLite + SQLAlchemy 2.0 / Alembic** | SQLite 3 | Zero-infrastructure relational database, zero-latency local queries, ACID compliance, portable across any laptop or cloud container. |
| **Data Interchange** | **WCO / CBP Standard XML (`lxml`)** | lxml 5.2+ | Fast, validatable XML generation following World Customs Organization (WCO) Data Model v3.0 declaration standards. |

---

## 3. High-Level System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React + Vite + Tailwind)"]
        UI_Upload["Document Uploader\n(Invoice, Packing List, B/L)"]
        UI_Matrix["Cross-Document\nComparison Matrix"]
        UI_HS["HS Code & Sanctions\nReview Card"]
        UI_HITL["Human Approval\nModal / Decision Gate"]
        UI_XML["XML Declaration\nViewer & Downloader"]
        UI_Audit["Immutable Audit\nLog Timeline"]
    end

    subgraph Backend["Backend API Gateway (FastAPI)"]
        API_Route["FastAPI Endpoints\n(/api/shipments)"]
        Val["Pydantic v2 Schema\nValidation Engine"]
        DB[(SQLite Database\nShipments, Audits, XML)]
    end

    subgraph Orchestrator["Agentic Processing Layer (LangGraph)"]
        direction TB
        Node_Extract["1. Gemini Document Extraction\n(Multi-modal PDF -> Structured JSON)"]
        Node_Norm["2. Data Normalization & Unit Parsing\n(lbs -> kg, Currency, Date ISO)"]
        Node_Triangulate["3. Deterministic Triangulation Auditor\n(Weight, Value, Qty, Parties)"]
        Node_Screen["4. Sanctions & Embargo Screener\n(RapidFuzz vs OFAC/UN List)"]
        Node_Classify["5. HS Code Classifier\n(Curated Tariff Knowledge Base + Gemini RAG)"]
        Node_Risk["6. Risk Aggregator & Explainer\n(Gemini Business Context Synthesis)"]
        Node_HITL{"7. Human Approval Gate\n(LangGraph Interrupt)"}
        Node_XML["8. WCO XML Declaration Generator\n(Deterministic lxml builder)"]

        Node_Extract --> Node_Norm --> Node_Triangulate --> Node_Screen --> Node_Classify --> Node_Risk --> Node_HITL
        Node_HITL -- "Approved" --> Node_XML
        Node_HITL -- "Rejected / Amending" --> UI_HITL
    end

    UI_Upload --> API_Route
    API_Route --> Val --> Orchestrator
    Orchestrator --> DB
    DB --> UI_Matrix
    DB --> UI_HS
    DB --> UI_XML
    DB --> UI_Audit
```

---

## 4. AI & Gemini Integration Architecture

### 4.1 Multi-modal Document Understanding Strategy
Instead of relying on fragile, multi-step Tesseract OCR or external vision models, our architecture directly passes the source PDF bytes to Google Gemini (`gemini-2.5-flash` or `gemini-1.5-pro`). Gemini natively parses layout geometries, tables, headers, stamps, and signatures in one pass.

To ensure **100% deterministic parsing**, all extractions are forced into strict Pydantic JSON schemas via Gemini's Structured Outputs (`response_schema`).

### 4.2 Document Extraction Schemas

#### 4.2.1 Commercial Invoice Schema
```json
{
  "document_type": "COMMERCIAL_INVOICE",
  "invoice_number": "INV-2026-9812",
  "invoice_date": "2026-11-15",
  "seller": {
    "name": "Shenzhen Precision Electronics Ltd",
    "address": "Building 4, High-Tech Industrial Park, Shenzhen, China",
    "tax_id": "91440300MA5XXXXXX"
  },
  "buyer": {
    "name": "Apex Global Automotive Systems Inc",
    "address": "1200 Innovation Way, Detroit, MI 48201, USA",
    "tax_id": "38-XXXXXXX"
  },
  "incoterms": "FOB",
  "currency": "USD",
  "line_items": [
    {
      "item_number": 1,
      "description": "Electronic control unit for electric power steering",
      "hs_code_declared": "8537.10.90",
      "quantity": 100,
      "unit_of_measure": "PCS",
      "unit_price": 450.00,
      "total_value": 45000.00,
      "country_of_origin": "CN"
    }
  ],
  "total_amount": 45000.00,
  "payment_terms": "Net 30"
}
```

#### 4.2.2 Packing List Schema
```json
{
  "document_type": "PACKING_LIST",
  "packing_list_number": "PL-2026-9812",
  "invoice_reference": "INV-2026-9812",
  "shipper": {
    "name": "Shenzhen Precision Electronics Ltd",
    "address": "Shenzhen, China"
  },
  "consignee": {
    "name": "Apex Global Automotive Systems Inc",
    "address": "Detroit, MI, USA"
  },
  "packages": [
    {
      "package_number": "1-10",
      "package_type": "Wooden Crates",
      "item_description": "Electronic control unit",
      "quantity": 100,
      "unit_of_measure": "PCS",
      "net_weight_kg": 1150.0,
      "gross_weight_kg": 1420.0,
      "dimensions_cm": "120x80x100"
    }
  ],
  "total_packages": 10,
  "total_net_weight_kg": 1150.0,
  "total_gross_weight_kg": 1420.0,
  "total_volume_cbm": 9.6
}
```

#### 4.2.3 Bill of Lading (B/L) Schema
```json
{
  "document_type": "BILL_OF_LADING",
  "bl_number": "MAEU982341209",
  "carrier_name": "Maersk Line",
  "shipper": {
    "name": "Shenzhen Precision Electronics Ltd",
    "address": "Shenzhen, China"
  },
  "consignee": {
    "name": "Apex Global Automotive Systems Inc",
    "address": "Detroit, MI, USA"
  },
  "notify_party": {
    "name": "Great Lakes Customs Clearance Brokerage",
    "address": "Detroit, MI, USA"
  },
  "vessel_name": "MAERSK MC-KINNEY MOLLER",
  "voyage_number": "2604E",
  "port_of_loading": "Yantian, Shenzhen, China",
  "port_of_discharge": "Long Beach, CA, USA",
  "place_of_delivery": "Detroit, MI, USA",
  "container_numbers": ["MSKU7612349"],
  "goods_description": "Electronic control units for automotive industry, 10 crates",
  "declared_quantity": 100,
  "declared_gross_weight_kg": 1420.0,
  "declared_volume_cbm": 9.6,
  "freight_terms": "FREIGHT PREPAID"
}
```

---

### 4.3 Division of Labor: Deterministic vs. AI Logic

| Task | Execution Engine | Reason |
| :--- | :--- | :--- |
| **Weight comparison** | **Python (Deterministic)** | Exact numerical subtraction ($\Delta = 1420 - 1240 = 180\text{ kg}$). Never trust LLMs for pure arithmetic. |
| **Quantity & total value check** | **Python (Deterministic)** | Tolerance $\pm 0.00$. Strict line-item arithmetic validation. |
| **Missing required fields** | **Python (Pydantic)** | Strict presence validator on mandatory customs declaration fields. |
| **Party Name & Address matching** | **Python (RapidFuzz)** | Token Set Ratio calculation $\ge 85\%$ threshold for spelling variations. |
| **Sanctions screening** | **Python (Exact + Fuzzy)** | Deterministic match against consolidated UN/OFAC entity names and restricted country codes. |
| **Semantic product description check** | **Gemini (Semantic AI)** | Discerning whether *"Electronic control unit"* and *"Auto engine controller"* denote the identical commercial goods or create tariff ambiguity. |
| **Discrepancy explanation** | **Gemini (Explainable AI)** | Generating human-readable context on why an 180 kg weight discrepancy triggers secondary customs inspection (anti-smuggling / incorrect manifest penalty). |
| **HS Code retrieval & reasoning** | **Hybrid (RAG + Gemini)** | Querying verified chapter/heading database, then asking Gemini to rank candidates based on technical component characteristics and trade notes. |
| **XML Generation & Formatting** | **Python (`lxml`)** | Pure deterministic template compilation against WCO Customs Declaration Schema. |

---

## 5. Discrepancy Detection & Cross-Document Triangulation Engine

### 5.1 The Triangulation Matrix
The engine compares the three documents across 8 critical compliance vectors:

```
                  ┌───────────────────────┐
                  │  Commercial Invoice   │
                  └───────────┬───────────┘
                              │
             Party Names, Value, Currency, Qty, Terms
                              │
                              ▼
    ┌───────────────────────────────────────────────────┐
    │          Triangulation Verification Node          │
    │  (Checks cross-document alignment & tolerances)   │
    └──────────────────┬─────────────┬──────────────────┘
                       │             │
        Weights, Qty,  │             │  Weights, Vessel,
        Package Type   │             │  Container, Port
                       ▼             ▼
          ┌─────────────────┐   ┌──────────────────────┐
          │  Packing List   │   │    Bill of Lading    │
          └─────────────────┘   └──────────────────────┘
```

### 5.2 Discrepancy Evaluation Rules

```python
class DiscrepancySeverity(str, Enum):
    CRITICAL = "CRITICAL"  # Blocks declaration generation (e.g. weight mismatch > 1%, sanctions hit)
    WARNING  = "WARNING"   # Requires confirmation (e.g. minor description variation, address typo)
    INFO     = "INFO"      # Informational notes (e.g. payment terms omitted from BL)

class DiscrepancyRule:
    # 1. Gross Weight Check
    # Packing List vs Bill of Lading vs Invoice (if stated)
    # Threshold: Delta > 0.5% or > 5 kg triggers CRITICAL
    
    # 2. Quantity Check
    # Invoice Line Total vs Packing List Package Total vs BL Declared Qty
    # Threshold: Delta != 0 triggers CRITICAL
    
    # 3. Party Alignment Check
    # Shipper (Invoice Seller vs PL Shipper vs BL Shipper)
    # Consignee (Invoice Buyer vs PL Consignee vs BL Consignee)
    # Threshold: RapidFuzz score < 85 triggers WARNING or CRITICAL
    
    # 4. Value Consistency
    # Sum of line items == Invoice Total. Currency matches throughout.
    
    # 5. Semantic Description Alignment
    # Gemini analyzes if descriptions in Invoice and BL are compatible.
```

---

## 6. HS Classification & Sanctions Data Architecture

### 6.1 Curated HS Code Reference Database
To guarantee fast, offline, and reliable demonstrations, the application packages an embedded JSON/SQLite reference database containing key chapters commonly featured in international trade hackathons:
- **Chapter 84:** Machinery, mechanical appliances, reactors, boilers, computers.
- **Chapter 85:** Electrical machinery, telecommunications equipment, sound recorders, ECUs (`8537.10`, `8542.31`).
- **Chapter 87:** Vehicles, automotive parts, tractors, electrical accessories (`8708.29`, `8708.99`).
- **Chapter 90:** Optical, photographic, medical instruments (`9031.80`, `9032.89`).

#### Candidate Suggestion Pipeline:
1. Product description extracted by Gemini.
2. Vector / keyword search over the curated WCO 6-digit tariff index.
3. Top 3 candidates fetched with Section/Chapter notes.
4. Gemini outputs reasoning for each candidate, confidence percentage, and the required General Rules for the Interpretation (GRI) of the Harmonized System.

### 6.2 Curated Sanctions Reference Database
Contains normalized records derived from:
- **UN Security Council Consolidated List** (Sanctioned individuals, front companies, vessels).
- **OFAC Specially Designated Nationals (SDN) List** (Select high-profile entries and known fictitious testing entities like "Bad Actors Shipping Co", "Red Star Electronics Pyongyang").
- **Country Embargo Table:** ISO-2 codes (`CU`, `IR`, `KP`, `SY`, `RU` targeted sectors).

#### Screening Logic:
```python
def screen_entity(name: str, country: str) -> List[SanctionsHit]:
    hits = []
    # 1. Embargo check
    if country in EMBARGOED_COUNTRIES:
        hits.append(SanctionsHit(level="CRITICAL", reason=f"Country {country} under comprehensive trade embargo"))
    
    # 2. Fuzzy entity match against SDN list
    for sdn in SDN_DATABASE:
        similarity = fuzz.token_sort_ratio(name.lower(), sdn["name"].lower())
        if similarity >= 88:
            hits.append(SanctionsHit(level="CRITICAL", matched_entity=sdn["name"], score=similarity, program=sdn["program"]))
    return hits
```

---

## 7. LangGraph State Machine Workflow

### 7.1 State Graph Schema (`TradeComplianceState`)
```python
from typing import TypedDict, List, Dict, Any, Optional

class TradeComplianceState(TypedDict):
    shipment_id: str
    raw_files: Dict[str, str]           # file_type -> file_path
    extracted_data: Dict[str, Any]      # invoice, packing_list, bill_of_lading
    normalized_data: Dict[str, Any]
    discrepancies: List[Dict[str, Any]]
    sanctions_hits: List[Dict[str, Any]]
    hs_suggestions: List[Dict[str, Any]]
    overall_risk_score: str             # "LOW", "MEDIUM", "HIGH", "CRITICAL"
    ai_explanation: str
    status: str                         # "INGESTED", "AUDITED", "AWAITING_REVIEW", "APPROVED", "REJECTED"
    human_decision: Optional[Dict[str, Any]]
    customs_xml: Optional[str]
    audit_trail: List[Dict[str, Any]]
```

### 7.2 Graph Execution Flow & HITL Interrupt

```
[Start]
   │
   ▼
[node_extract_documents]  <--- Ingests 3 PDFs, calls Gemini with Pydantic JSON schema
   │
   ▼
[node_normalize_data]     <--- Normalizes weights to kg, prices to USD, trims whitespace
   │
   ▼
[node_run_auditor]        <--- Deterministic cross-document checks (weights, items, values)
   │
   ▼
[node_screen_sanctions]   <--- Fuzzy match on parties + country embargoes
   │
   ▼
[node_classify_hs]        <--- RAG candidate lookup + Gemini classification rationale
   │
   ▼
[node_aggregate_risk]     <--- Gemini summarizes discrepancies & business impact
   │
   ▼
=============================================================================
[node_human_review_wait]  <--- LANGGRAPH INTERRUPT BEFORE NODE
   • State pauses here.
   • Frontend displays Discrepancy Matrix, HS Candidates, and Sanctions Alert.
   • Awaiting Human Decision: Approve, Reject, or Edit & Re-audit.
=============================================================================
   │
   ├─► [User: "Approved"]  ────────► [node_generate_declaration] ──► [node_finalize_audit] ──► [End]
   │                                  (Builds WCO/CBP XML)
   └─► [User: "Rejected"]  ────────► [node_finalize_audit] ────────► [End]
```

---

## 8. Database Schema & Architecture

The database is built on SQLite using SQLAlchemy 2.0 ORM models.

```mermaid
erDiagram
    SHIPMENTS ||--o{ DOCUMENTS : "has"
    SHIPMENTS ||--o{ DISCREPANCIES : "contains"
    SHIPMENTS ||--o{ SANCTIONS_HITS : "records"
    SHIPMENTS ||--o{ HS_CLASSIFICATIONS : "suggests"
    SHIPMENTS ||--o{ AUDIT_LOGS : "logs"
    SHIPMENTS ||--o| CUSTOMS_DECLARATIONS : "generates"

    SHIPMENTS {
        string id PK
        string reference_number
        string status
        string overall_risk_score
        float total_declared_value
        string currency
        datetime created_at
        datetime updated_at
    }

    DOCUMENTS {
        string id PK
        string shipment_id FK
        string document_type
        string file_name
        string file_path
        string file_hash
        json raw_extracted_json
        datetime uploaded_at
    }

    DISCREPANCIES {
        string id PK
        string shipment_id FK
        string field_name
        string severity
        string document_a
        string value_a
        string document_b
        string value_b
        string delta
        string explanation
        boolean is_resolved
    }

    SANCTIONS_HITS {
        string id PK
        string shipment_id FK
        string entity_name
        string matched_sdn_name
        float match_score
        string sanctions_program
        string severity
    }

    HS_CLASSIFICATIONS {
        string id PK
        string shipment_id FK
        string line_item_description
        string hs_code
        float confidence
        string rationale
        boolean user_selected
    }

    CUSTOMS_DECLARATIONS {
        string id PK
        string shipment_id FK
        string declaration_number
        string xml_payload
        string approved_by
        datetime approved_at
    }

    AUDIT_LOGS {
        string id PK
        string shipment_id FK
        string actor
        string action
        json state_snapshot
        string comments
        datetime timestamp
    }
```

---

## 9. Complete API Specifications

All endpoints run on `http://localhost:8000/api/v1`.

### 9.1 Upload & Ingestion
- **`POST /shipments/upload`**
  - **Description:** Uploads the trio of documents (Commercial Invoice, Packing List, Bill of Lading) or triggers pre-loaded Demo shipments.
  - **Request:** `multipart/form-data`
    - `invoice`: File (PDF)
    - `packing_list`: File (PDF)
    - `bill_of_lading`: File (PDF)
    - `demo_preset`: Optional string (`"DEMO_A_ERROR"` or `"DEMO_B_CLEAN"`)
  - **Response (201 Created):**
    ```json
    {
      "shipment_id": "shpm_8f9a2b1c",
      "status": "PROCESSING",
      "files_uploaded": ["invoice.pdf", "packing_list.pdf", "bill_of_lading.pdf"]
    }
    ```

### 9.2 Analysis & Status
- **`GET /shipments/{shipment_id}/analysis`**
  - **Description:** Retrieves the complete extraction, discrepancy report, sanctions hits, and HS suggestions.
  - **Response (200 OK):**
    ```json
    {
      "shipment_id": "shpm_8f9a2b1c",
      "status": "AWAITING_REVIEW",
      "risk_level": "CRITICAL",
      "summary": "Weight mismatch detected: Invoice states 1,240 kg, while Packing List and B/L state 1,420 kg (Delta: +180 kg). Requires verification.",
      "discrepancies": [
        {
          "field": "Gross Weight",
          "severity": "CRITICAL",
          "doc_a": "Commercial Invoice",
          "value_a": "1,240 kg",
          "doc_b": "Packing List",
          "value_b": "1,420 kg",
          "delta": "+180 kg (+14.5%)",
          "regulatory_impact": "Discrepancy exceeds standard 0.5% manifest tolerance. Will prompt port secondary physical inspection and potential false declaration penalty."
        }
      ],
      "sanctions": {
        "status": "PASSED",
        "matches": []
      },
      "hs_classification": [
        {
          "line_item": "Electronic control unit for electric power steering",
          "suggested_code": "8537.10.90",
          "confidence": 0.94,
          "description": "Boards, panels, consoles, desks, cabinets and other bases for electric control",
          "alternative_codes": ["8708.29.90", "8542.31.00"]
        }
      ]
    }
    ```

### 9.3 Human-in-the-Loop Decision
- **`POST /shipments/{shipment_id}/decision`**
  - **Description:** Submits customs broker approval, rejection, or manual amendment.
  - **Request Body:**
    ```json
    {
      "decision": "APPROVED",
      "reviewer_name": "Marcus Vance, Licensed Broker (#4921)",
      "override_notes": "Shipper confirmed typing typo on Invoice. Addendum received aligning weight to 1,420 kg.",
      "amendments": {
        "declared_gross_weight_kg": 1420.0,
        "selected_hs_code": "8537.10.90"
      }
    }
    ```
  - **Response (200 OK):**
    ```json
    {
      "shipment_id": "shpm_8f9a2b1c",
      "status": "APPROVED",
      "declaration_id": "DEC-US-2026-004921",
      "declaration_xml_ready": true
    }
    ```

### 9.4 Declaration XML Export
- **`GET /shipments/{shipment_id}/declaration/xml`**
  - **Description:** Downloads the verified customs declaration XML file.
  - **Response (200 OK):** `application/xml`
    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <WCOCustomsDeclaration xmlns="urn:wco:datamodel:WCO:Declaration:3" version="3.0">
      <DeclarationHeader>
        <ID>DEC-US-2026-004921</ID>
        <TypeCode>IM4</TypeCode>
        <DeclarationDate>2026-11-29T14:30:00Z</DeclarationDate>
        <Submitter>Marcus Vance, Licensed Broker (#4921)</Submitter>
      </DeclarationHeader>
      <GoodsShipment>
        <InvoiceReference>INV-2026-9812</InvoiceReference>
        <TransportDocumentReference>MAEU982341209</TransportDocumentReference>
        <Consignment>
          <TotalGrossMassMeasure unitCode="KGM">1420.0</TotalGrossMassMeasure>
          <VesselName>MAERSK MC-KINNEY MOLLER</VesselName>
          <PortOfDischarge>USLAX</PortOfDischarge>
        </Consignment>
        <GovernmentAgencyGoodsItem>
          <SequenceNumeric>1</SequenceNumeric>
          <Commodity>
            <TariffClassificationCode>85371090</TariffClassificationCode>
            <Description>Electronic control unit for electric power steering</Description>
          </Commodity>
          <GoodsMeasure>
            <GrossMassMeasure unitCode="KGM">1420.0</GrossMassMeasure>
            <TariffQuantity unitCode="PCS">100</TariffQuantity>
          </GoodsMeasure>
          <CustomsValuation>
            <ItemChargeAmount currencyID="USD">45000.00</ItemChargeAmount>
          </CustomsValuation>
        </GovernmentAgencyGoodsItem>
      </GoodsShipment>
    </WCOCustomsDeclaration>
    ```

### 9.5 Audit Trail
- **`GET /shipments/{shipment_id}/audit-trail`**
  - **Description:** Returns the chronological immutable audit log for regulatory compliance.

---

## 10. Complete Folder & File Structure

```
december/
├── README.md
├── TRADE_COMPLIANCE_BLUEPRINT.md            # This comprehensive document
├── package.json                             # Root orchestrator script (concurrently)
│
├── backend/
│   ├── requirements.txt                     # fastapi, uvicorn, google-genai, langgraph, rapidfuzz, sqlalchemy, lxml
│   ├── .env.example                         # GEMINI_API_KEY, PORT, ENVIRONMENT
│   ├── main.py                              # FastAPI app entry point & route registration
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py                        # App settings & Gemini API keys
│   │   ├── database.py                      # SQLite engine & sessionmaker
│   │   ├── models/                          # SQLAlchemy database entities
│   │   │   ├── __init__.py
│   │   │   ├── shipment.py
│   │   │   ├── document.py
│   │   │   ├── discrepancy.py
│   │   │   └── audit_log.py
│   │   ├── schemas/                         # Pydantic validation models
│   │   │   ├── __init__.py
│   │   │   ├── extraction.py                # Invoice, PL, BL structured output schemas
│   │   │   ├── discrepancy.py
│   │   │   └── shipment.py
│   │   ├── services/                        # Business logic modules
│   │   │   ├── __init__.py
│   │   │   ├── gemini_extractor.py          # Multi-modal PDF extraction via Gemini
│   │   │   ├── document_auditor.py          # Deterministic cross-check engine
│   │   │   ├── hs_classifier.py             # HS code lookup & AI rationale
│   │   │   ├── sanctions_screener.py        # RapidFuzz entity & country embargo check
│   │   │   ├── xml_generator.py             # WCO/CBP XML generator using lxml
│   │   │   └── audit_service.py             # Audit trail recorder
│   │   ├── graph/                           # LangGraph State Machine
│   │   │   ├── __init__.py
│   │   │   ├── state.py                     # TradeComplianceState definition
│   │   │   ├── nodes.py                     # Execution nodes
│   │   │   └── workflow.py                  # StateGraph compiler with interrupt_before
│   │   └── api/                             # REST API Routers
│   │       ├── __init__.py
│   │       ├── shipments.py
│   │       ├── demo.py                      # Fast preset loader for Demo A & Demo B
│   │       └── audit.py
│   │
│   └── reference_data/                      # Curated compliance databases
│       ├── hs_codes_curated.json            # Electronic, auto, industrial tariff chapters
│       ├── ofac_un_sanctions_sample.json    # Verified sample sanctions dataset
│       └── embargoed_countries.json         # ISO-2 embargo list
│
├── frontend/
│   ├── package.json                         # React, Vite, Tailwind, Lucide, TanStack Query
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── components/
│       │   ├── Navbar.tsx                   # Top navigation with status & demo presets
│       │   ├── DocumentUploadModal.tsx      # Tri-document drag-and-drop & preset buttons
│       │   ├── ShipmentStatusBadge.tsx      # Risk pills: Critical, Warning, Passed
│       │   ├── ComparisonMatrix.tsx         # Side-by-side Invoice vs PL vs BL diff view
│       │   ├── DiscrepancyCard.tsx          # Explainable mismatch card with delta & impact
│       │   ├── HSClassifierCard.tsx         # HS code candidates with confidence meters
│       │   ├── SanctionsBadge.tsx           # Entity screening indicator
│       │   ├── HumanApprovalModal.tsx       # Decision dialog (Approve / Reject / Amend)
│       │   ├── XMLViewer.tsx                # Syntax-highlighted WCO XML modal + download
│       │   └── AuditTimeline.tsx            # Step-by-step activity audit trail
│       ├── pages/
│       │   ├── DashboardPage.tsx            # Main overview & active shipments table
│       │   └── ShipmentDetailPage.tsx       # Deep verification workspace
│       ├── services/
│       │   └── api.ts                       # Axios / Fetch client for FastAPI backend
│       └── types/
│           └── index.ts                     # TypeScript interfaces matching Pydantic models
│
└── sample_documents/                        # Synthetic Demo shipments
    ├── demo_a_error/
    │   ├── commercial_invoice_error.pdf     # Shows 1,240 kg
    │   ├── packing_list_error.pdf           # Shows 1,420 kg (180 kg mismatch)
    │   └── bill_of_lading_error.pdf         # Shows 1,420 kg
    └── demo_b_clean/
        ├── commercial_invoice_clean.pdf     # 100% aligned
        ├── packing_list_clean.pdf           # 100% aligned
        └── bill_of_lading_clean.pdf         # 100% aligned
```

---

## 11. Two-Member Task Division

To maximize velocity during a 3-day sprint, the responsibilities are strictly divided across domain boundaries:

```
┌───────────────────────────────────────┬───────────────────────────────────────┐
│        MEMBER 1: AI & BACKEND         │      MEMBER 2: FRONTEND & DEMO        │
├───────────────────────────────────────┼───────────────────────────────────────┤
│ • FastAPI project setup & config      │ • React + Vite + Tailwind setup       │
│ • Database models & SQLite migration  │ • UI Component system & layout        │
│ • Google Gemini SDK extraction engine │ • Document Upload & Drag-and-Drop     │
│ • Deterministic triangulation auditor │ • Triangulation Matrix & Diff viewer  │
│ • HS database & classifier service    │ • Discrepancy Alert & Explain cards   │
│ • Sanctions screening engine          │ • Human-in-the-Loop Approval Modal    │
│ • LangGraph StateGraph & interrupts   │ • XML Viewer & Download trigger       │
│ • WCO Customs XML generation (lxml)   │ • Synthetic PDF Document generator    │
│ • Comprehensive backend test suite    │ • Demo rehearsal & Pitch presentation │
└───────────────────────────────────────┴───────────────────────────────────────┘
```

---

## 12. Three-Day Implementation Schedule

### Day 1: Scaffolding, Extraction & Core Auditor
- **Morning (09:00 - 13:00):**
  - Member 1: Scaffold FastAPI, SQLite DB, Pydantic extraction schemas, and Gemini multi-modal PDF parser.
  - Member 2: Scaffold React + Vite + Tailwind CSS, establish component library, setup API client.
- **Afternoon (14:00 - 18:00):**
  - Member 1: Implement `document_auditor.py` with deterministic cross-checking rules (weight delta, unit normalization, item totals).
  - Member 2: Build Multi-Document Upload view with tabs for Invoice, Packing List, and Bill of Lading.
- **Evening (19:00 - 22:00):**
  - Integration: Verify PDF upload -> Gemini extraction -> raw JSON rendered in React UI.

### Day 2: Compliance Logic, LangGraph & Matrix UI
- **Morning (09:00 - 13:00):**
  - Member 1: Build `hs_classifier.py` (JSON catalog + Gemini rationale) and `sanctions_screener.py` (RapidFuzz SDN check).
  - Member 2: Build the **Cross-Document Comparison Matrix** (side-by-side field comparison with green/red visual diff flags).
- **Afternoon (14:00 - 18:00):**
  - Member 1: Implement LangGraph workflow with `interrupt_before=["human_review_node"]`.
  - Member 2: Build Discrepancy Cards (explaining *what*, *why it matters*, and *regulatory impact*) + HS code candidate badges.
- **Evening (19:00 - 22:00):**
  - Integration: Trigger LangGraph state run; verify pipeline pauses cleanly at the Human Review gate.

### Day 3: HITL Approval, XML Export, Demo Polish & Rehearsal
- **Morning (09:00 - 13:00):**
  - Member 1: Build `xml_generator.py` converting approved shipment state into WCO/CBP XML; build immutable audit trail.
  - Member 2: Build Human Approval Modal (Approve, Reject, Amend weight/code) and XML viewer/downloader.
- **Afternoon (14:00 - 18:00):**
  - Both: Generate synthetic Demo A (180 kg mismatch) and Demo B (clean) PDF files; implement "One-Click Demo Loader" buttons in Navbar.
- **Evening (19:00 - 22:00):**
  - End-to-end dry runs, latency tuning (cache pre-parsed demo responses for offline resilience), slide deck and live pitch rehearsal.

---

## 13. Testing Strategy & Expected Verification Metrics

### 13.1 Automated Backend Test Suite (`pytest`)
1. **`test_unit_normalizer`**: Validates `1,240 kg`, `1240 KGS`, `2733.72 lbs` normalize to identical floating point kilograms.
2. **`test_auditor_weight_discrepancy`**: Given Invoice 1,240 kg and PL 1,420 kg, verifies a `CRITICAL` discrepancy of `+180 kg` is flagged.
3. **`test_auditor_clean`**: Given identical fields, asserts `discrepancies == []` and `status == "PASSED"`.
4. **`test_sanctions_screener`**: Asserts `"Bad Actors Shipping Ltd"` or country `"KP"` immediately trips `CRITICAL` block.
5. **`test_xml_generation`**: Asserts generated XML parses validly against standard XML parsers and contains all required WCO elements (`TotalGrossMassMeasure`, `TariffClassificationCode`, `InvoiceReference`).

---

## 14. Deployment Architecture

### 14.1 Local Hackathon Execution (Recommended)
- **FastAPI Backend:** Runs natively on `http://localhost:8000` (`uvicorn backend.main:app --reload`).
- **React Frontend:** Runs natively on `http://localhost:5173` (`npm run dev`).
- **Orchestration:** Root `package.json` with `concurrently "npm run backend" "npm run frontend"`.

### 14.2 Cloud Container Backup (Render / Docker)
A minimal `Dockerfile` packaging FastAPI and serving the pre-built React static distribution from `/static`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./backend
COPY frontend/dist/ ./backend/static
EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 15. Complete Hackathon Demonstration Plan

### 15.1 The 4-Minute Winning Pitch Script

| Time | Screen / Visual | Speaker Script |
| :--- | :--- | :--- |
| **0:00 - 0:45** | Problem Slide: 3 real customs documents side by side | *"In international trade, a single clerical mistake costs millions in port demurrage. When an exporter types 1,240 kg on an invoice, but the packing list reads 1,420 kg, customs flags it as contraband or false declaration. Today, human customs brokers spend hours manually squinting at PDFs to cross-verify them. We built the AI Trade Compliance Agent to solve this."* |
| **0:45 - 2:00** | **Demo A (Error Case):** Click *"Load Demo A (Discrepancy)"* button | *"Watch: With one click, our agent ingests the Invoice, Packing List, and Bill of Lading. Gemini extracts the complex layouts into structured schemas. Then, our deterministic Python auditor runs cross-document triangulation. Instantly, our UI flags a CRITICAL 180 kg weight discrepancy. Gemini explains the legal risk: secondary port inspection and severe customs delays. Notice the system refuses to generate a customs declaration without human authorization."* |
| **2:00 - 2:45** | **HITL Correction:** Reviewer inspects and updates weight to 1,420 kg | *"As a licensed broker, I review the discrepancy, select the evidence-backed HS code 8537.10 suggested by our tariff engine, confirm the corrected weight, and click 'Approve'. Immediately, the LangGraph workflow resumes, an immutable audit entry is stamped, and a verified, WCO-compliant XML customs declaration is generated and ready for direct border filing."* |
| **2:45 - 3:30** | **Demo B (Clean Case):** Click *"Load Demo B (Clean)"* button | *"Now let's load a compliant shipment. All triangulation checks pass with green badges. Parties are screened against OFAC and UN sanctions in milliseconds with zero hits. The broker approves in 5 seconds. Clearance time drops from 45 minutes to 30 seconds."* |
| **3:30 - 4:00** | Architecture & Impact Slide | *"We combine multi-modal Gemini for document perception with deterministic Python for zero-hallucination compliance math. Real software, real trade facilitation, ready for production."* |

---

## 16. Risks, Limitations & Fallback Strategies

| Potential Failure Point | Likelihood | Fallback / Mitigation Strategy |
| :--- | :--- | :--- |
| **Gemini API Rate Limiting / Network Outage during live demo** | Medium | **Fixture Mode / Local Cache:** Backend implements a fallback disk cache (`backend/reference_data/cached_extractions/`). If the API times out or network drops, it seamlessly serves verified pre-extracted JSON responses. |
| **Scanned / Low-res PDF fails extraction** | Low | Provide clean synthetic vector PDFs generated via ReportLab for the demo, while maintaining PyPDF2 text extraction fallback in the backend. |
| **Hallucinated HS Code / Wrong Tariff** | Medium | The system limits recommendations to the verified local curated catalog and explicitly displays a **Confidence Score** and **Alternative Codes**, requiring broker sign-off before declaration creation. |
| **Frontend/Backend Port Misconfiguration** | Low | Hardcode CORS middleware in FastAPI to allow `["*"]` for local hackathon demo stability. |

---

## 17. The Master Antigravity Implementation Prompt

> **Copy and run the prompt below in Antigravity to build the entire system autonomously.**

```markdown
You are an expert full-stack engineer and AI systems architect building the "AI-Powered Trade Compliance & Customs Agent".
Follow the comprehensive specifications detailed in `TRADE_COMPLIANCE_BLUEPRINT.md`.

Build the entire system end-to-end with production-grade quality:
1. Root directory: Set up a cohesive monorepo with `backend/` and `frontend/`.
2. Backend (FastAPI + Python 3.11):
   - `backend/app/schemas/extraction.py`: Pydantic schemas for Commercial Invoice, Packing List, Bill of Lading, Discrepancies, and Customs XML.
   - `backend/app/services/gemini_extractor.py`: Google GenAI multi-modal extraction using `gemini-2.5-flash` with structured outputs. Include graceful cached fixtures fallback for offline/demo reliability.
   - `backend/app/services/document_auditor.py`: Deterministic triangulation logic checking gross weight, net weight, line-item quantities, total value, currency, and party names via RapidFuzz.
   - `backend/app/services/hs_classifier.py`: Curated 6-digit HS code search and Gemini classification rationale.
   - `backend/app/services/sanctions_screener.py`: Fuzzy matching against OFAC/UN sanctions sample and country embargo list.
   - `backend/app/services/xml_generator.py`: Deterministic WCO Data Model v3.0 customs declaration XML builder.
   - `backend/app/graph/workflow.py`: LangGraph workflow managing the state machine from ingestion to human-in-the-loop interrupt and XML generation.
   - `backend/app/api/`: REST endpoints for document upload, analysis status, human approval/rejection, declaration download, audit trail, and instant Demo A/B preset loaders.
   - `backend/reference_data/`: Seed with curated HS codes, sanctions entities, and pre-extracted demo fixtures.
3. Frontend (React + Vite + Tailwind CSS + Lucide Icons):
   - Professional, high-density enterprise dashboard ("Stripe/Palantir for Customs").
   - Navigation bar with status and "Load Demo A (Error Case)" & "Load Demo B (Clean Case)" quick-action buttons.
   - Tri-Document Upload Area with drag-and-drop support.
   - Cross-Document Triangulation Comparison Matrix highlighting line-by-line differences between Invoice, Packing List, and B/L with visual red/green indicators.
   - Explainable Discrepancy Cards with regulatory impact notes.
   - HS Code Candidate Suggestion card with confidence scores and alternative tariff codes.
   - Sanctions Screening card showing party clearance status.
   - Human-in-the-Loop Review & Decision Modal allowing the broker to approve, reject, or edit discrepancies.
   - Syntax-highlighted WCO XML Declaration Viewer with direct `.xml` file download.
   - Chronological Audit Trail timeline showing every step, timestamp, and actor.
4. Sample Documents & Demo Presets:
   - Provide synthetic demo PDFs/fixtures for Demo A (demonstrating the 1,240 kg vs 1,420 kg weight mismatch) and Demo B (100% clean shipment).
   - Ensure the app starts seamlessly via simple setup instructions.

Implement this cleanly, completely, and robustly.
```
