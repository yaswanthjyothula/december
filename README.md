# AI-Powered Trade Compliance & Customs Agent

> **An autonomous, explainable AI system that reads, triangulates, and verifies international shipping documents, identifies regulatory compliance risks, enforces human approval, and generates standards-compliant customs declaration XML.**

---

## 1. Project Overview

International ocean and air freight involves disparate shipping documents (Commercial Invoices, Packing Lists, and Bills of Lading) prepared independently across multiple entities. Discrepancies—such as weight variances, quantity mismatches, descriptive discrepancies, or sanctioned entities—cause costly demurrage penalties, cargo seizures, and border delays.

This application solves the problem by providing an integrated, explainable verification workflow:
1. **Multi-Modal PDF Extraction:** Ingests the trio of shipping documents using Google Gemini with structured Pydantic schemas.
2. **Deterministic Triangulation Auditor:** Mathematically cross-checks numerical weights, package counts, values, and party identities across all three documents.
3. **HS Code Tariff Reasoning:** Evaluates product descriptions against curated WCO 6-digit tariff catalogs using Gemini reasoning under the General Rules of Interpretation (GRI).
4. **Sanctions & Embargo Screening:** Screens trading parties and carrier vessels against synthetic OFAC SDN and UN Security Council sample datasets using RapidFuzz.
5. **LangGraph Agent Orchestration:** Coordinates multi-agent state progression with mandatory **Human-in-the-Loop (HITL)** interruption before filing.
6. **Customs Declaration XML Generation:** Compiles approved shipments into valid WCO Data Model v3.0 customs declarations.
7. **Immutable Audit Trail:** Maintains chronological audit logs of all AI findings and broker determinations.

---

## 2. Technology Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS, Lucide React, Axios.
- **Backend:** Python 3.12+, FastAPI, Pydantic v2, Uvicorn.
- **AI & Reasoning:** Google Gemini API (`gemini-2.5-flash`), official `google-genai` SDK.
- **Agent Orchestration:** LangGraph (StateGraph with human-in-the-loop interruption).
- **Document Processing:** ReportLab (synthetic vector PDF generation), PyPDF (pure-Python PDF extraction).
- **Matching & Logic:** RapidFuzz (C-optimized Levenshtein & token-set ratio), deterministic arithmetic.
- **Data Persistence:** SQLite + JSON schema store.
- **Testing:** Pytest, pytest-asyncio, HTTPX.

---

## 3. System Architecture & Workflow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       LANGGRAPH STATE MACHINE WORKFLOW                     │
└─────────────────────────────────────────────────────────────────────────────┘

  [Commercial Invoice]     [Packing List]     [Bill of Lading]
          │                       │                  │
          └───────────────────────┼──────────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ 1. Document Extraction    │  <-- Gemini Multi-modal PDF
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ 2. Document Auditor       │  <-- Deterministic Triangulation
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ 3. HS Classifier          │  <-- WCO Tariff Index + GRI Rationale
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ 4. Sanctions Checker      │  <-- RapidFuzz vs OFAC/UN Test Data
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ 5. Compliance Decision    │  <-- Risk Synthesis (LOW/MED/CRITICAL)
                    └─────────────┬─────────────┘
                                  ▼
          =================================================
          │ 6. HUMAN-IN-THE-LOOP APPROVAL (INTERRUPT GATE)│
          │    • Review Discrepancy Matrix                │
          │    • Approve / Amend / Reject                 │
          ========================┬========================
                                  │
                   ┌──────────────┴──────────────┐
                   │ [Approved]                  │ [Rejected]
                   ▼                             ▼
    ┌───────────────────────────┐        ┌───────────────┐
    │ 7. EDI / XML Generation   │        │ Process Ended │
    │    (WCO Data Model v3.0)  │        └───────────────┘
    └──────────────┬────────────┘
                   ▼
    ┌───────────────────────────┐
    │ Immutable Audit Log Stamp │
    └───────────────────────────┘
```

---

## 4. Project Directory Structure

```
december/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI server entry point & REST routers
│   │   ├── config.py            # App settings & Gemini configuration
│   │   ├── schema.py            # Pydantic v2 data contracts & enums
│   │   ├── gemini_client.py     # Google GenAI client & structured output wrapper
│   │   ├── extract.py           # Document extraction logic (Gemini + fallback)
│   │   ├── auditor.py           # Deterministic discrepancy auditor
│   │   ├── hs_classifier.py     # HS code classifier & GRI legal reasoning
│   │   ├── sanctions.py         # Fuzzy sanctions & country embargo screener
│   │   ├── agent.py             # LangGraph StateGraph & workflow controller
│   │   ├── edi_generator.py     # WCO Customs Declaration XML builder
│   │   ├── database.py          # SQLite database connection & CRUD methods
│   │   ├── audit_logger.py      # Immutable audit trail logger
│   │   └── utils.py             # PDF text extraction, unit normalizers, hashing
│   ├── data/
│   │   ├── hs_codes.json        # Curated WCO 6-digit tariff index
│   │   └── sanctions_demo.json  # Synthetic test sanctions & embargo dataset
│   ├── synthetic_docs/
│   │   ├── __init__.py
│   │   ├── generator.py         # ReportLab synthetic PDF generator
│   │   ├── shipment_001_discrepancy/ # Demo A PDFs (180kg mismatch)
│   │   └── shipment_002_clean/       # Demo B PDFs (100% clean)
│   ├── tests/
│   │   └── test_compliance.py   # Complete 14-test pytest suite
│   ├── requirements.txt         # Backend Python dependencies
│   ├── .env.example             # Template for API keys
│   └── .env                     # Local environment settings
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Navigation bar & demo presets
│   │   │   ├── WorkflowVisualizer.jsx   # Interactive LangGraph workflow diagram
│   │   │   ├── DiscrepancyMatrix.jsx    # Side-by-side reconciliation matrix
│   │   │   ├── DiscrepancyExplainCard.jsx # Explainable legal impact cards
│   │   │   ├── HSClassificationCard.jsx # HS candidate suggestions & confidence
│   │   │   ├── SanctionsCard.jsx        # Denied party screening results
│   │   │   ├── ApprovalModal.jsx        # Customs broker HITL decision dialog
│   │   │   ├── XMLDeclarationModal.jsx  # Syntax-highlighted XML viewer & export
│   │   │   └── AuditTimeline.jsx        # Immutable audit trail timeline
│   │   ├── views/
│   │   │   ├── DashboardView.jsx        # Overview & recent shipments
│   │   │   └── UploadView.jsx           # Tri-document upload & drag-and-drop
│   │   ├── api.js                       # Axios backend client
│   │   ├── App.jsx                      # Master layout & state coordinator
│   │   ├── index.css                    # Tailwind directives & theme styles
│   │   └── main.jsx                     # React entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── TRADE_COMPLIANCE_BLUEPRINT.md # Master architectural blueprint
├── package.json                  # Root runner script
└── README.md                     # Documentation
```

---

## 5. Quickstart & Installation

### Prerequisites
- Python 3.11 or 3.12 installed
- Node.js (v18+) and npm installed

### 1. Backend Setup
```bash
# Navigate to backend and install dependencies
pip install -r backend/requirements.txt

# (Optional) Add your Gemini API key in backend/.env:
# GEMINI_API_KEY=your_key_here
# GEMINI_MODEL=gemini-2.5-flash

# Generate synthetic demonstration PDFs:
python -m backend.synthetic_docs.generator

# Start the FastAPI backend server:
python -m uvicorn backend.app.main:app --reload --port 8000
```
Backend will be live at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

### 2. Frontend Setup
```bash
# Navigate to frontend and install packages
cd frontend
npm install

# Start Vite dev server
npm run dev
```
Frontend will be live at `http://localhost:5173`.

---

## 6. Automated Testing

Run the full automated test suite covering all 14 acceptance criteria:
```bash
python -m pytest backend/tests/test_compliance.py -v
```

### Verified Test Cases:
| Test ID | Test Case | Status |
| :--- | :--- | :--- |
| **01** | Valid multi-document PDF upload | ✅ PASSED |
| **02** | Invalid file extension rejection (.txt) | ✅ PASSED |
| **03** | Gemini structured extraction with mocked payload | ✅ PASSED |
| **04** | Pydantic schema validation enforcement | ✅ PASSED |
| **05** | Gross weight mismatch detection (1,240 kg vs 1,420 kg) | ✅ PASSED |
| **06** | Matching document verification (zero false positives) | ✅ PASSED |
| **07** | Missing information handled gracefully as null | ✅ PASSED |
| **08** | HS code candidate search & GRI legal rationale | ✅ PASSED |
| **09** | Sanctions screening fuzzy name matching | ✅ PASSED |
| **10** | Human-in-the-loop approval workflow execution | ✅ PASSED |
| **11** | Rejected shipment state handling (no XML produced) | ✅ PASSED |
| **12** | Valid WCO Customs Declaration XML generation | ✅ PASSED |
| **13** | Blocked XML generation attempt prior to approval | ✅ PASSED |
| **14** | Complete REST API endpoint responses | ✅ PASSED |

---

## 7. 3-Minute Hackathon Live Demo Plan

### Scenario 1: Shipment 001 (Discrepancy Case)
1. Click **"Demo A (Mismatch)"** in the top navbar.
2. The agent ingests the Invoice, Packing List, and Bill of Lading.
3. In **Document Analysis**, the **Triangulation Matrix** immediately flags:
   - **Commercial Invoice Gross Weight:** `1,240 kg`
   - **Packing List Gross Weight:** `1,420 kg`
   - **Bill of Lading Gross Weight:** `1,240 kg`
   - **HIGH Severity Alert:** `Variance of 180 kg (+14.5%)`.
4. The **Discrepancy Card** explains the regulatory impact: exceeds standard 0.5% manifest tolerance and triggers secondary inspection.
5. In **HS Classification**, the agent suggests `8537.10` (94% confidence) for *Electronic control unit*.
6. In **Sanctions Screening**, entities are cleared against the test dataset.
7. In **Customs XML**, generation is **LOCKED** with an alert.
8. Go to **Approval Center**: Enter broker name (*Marcus Vance*), review warehouse addendum, confirm weight reconciliation to `1,420 kg`, and click **"Confirm & Submit Determination: APPROVED"**.
9. The workflow completes, and the verified **WCO Customs Declaration XML** is instantly generated and downloadable.

### Scenario 2: Shipment 002 (Clean Case)
1. Click **"Demo B (Clean)"** in the top navbar.
2. All documents align across gross weight (`1,420 kg`), quantities (`100 PCS`), and parties.
3. Verification status is marked **PASS** with zero discrepancy flags.
4. The broker signs off in 5 seconds.

---

## 8. API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health & Gemini configuration status |
| `POST` | `/upload` | Multipart upload for Invoice, Packing List, and B/L |
| `POST` | `/extract` | Structured trade data extraction |
| `POST` | `/audit` | Cross-document discrepancy triangulation |
| `POST` | `/classify` | Tariff HS code classification |
| `POST` | `/screen` | Sanctions & denied party entity screening |
| `POST` | `/workflow/run` | Execute LangGraph pipeline up to human review |
| `POST` | `/workflow/resume`| Resume LangGraph pipeline after human decision |
| `POST` | `/approve` | Submit broker approval/rejection decision |
| `POST` | `/generate-xml` | Generate WCO declaration XML (approval enforced) |
| `GET` | `/shipments` | List all processed shipments |
| `GET` | `/shipments/{id}` | Detailed shipment dossier |
| `GET` | `/shipments/{id}/xml` | Download declaration XML file |
| `GET` | `/audit/{id}` | Chronological immutable audit trail |
| `POST` | `/demo/load-preset`| Instant loader for Demo A or Demo B |

---

## 9. Regulatory & Legal Notice

This application is an AI-assisted trade compliance copilot designed to empower licensed customs brokers and compliance officers. It does not replace official customs filing systems (such as US CBP ACE or EU ATLAS) and all synthetic datasets are provided for test purposes.
