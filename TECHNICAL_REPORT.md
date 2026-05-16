# AI Due Diligence Platform - Technical Report (Interview Prep)

This document is an interview-ready technical breakdown of the repository implementation.

---

## 1) One-Minute Project Pitch

`AI-Due-Diligence` is a full-stack M&A due diligence platform that combines:
- A role-based Virtual Data Room (VDR),
- An AI-powered evidence-grounded analysis pipeline,
- Collaboration workflows (requests, team, review),
- Auditability and export-ready outputs.

It helps buy-side, sell-side, and admin teams reduce manual DD effort while keeping decisions traceable to source documents.s

Key implementation anchors:
- Backend app and routes: `backend/main.py`
- AI pipeline: `backend/modules/agent/pipeline.py`
- Data model: `backend/core/models.py`
- Frontend shell/routing: `frontend/src/App.tsx`
- Frontend state orchestration: `frontend/src/store/analysisStore.ts`

---

## 2) Problem & Business Context

Traditional due diligence is fragmented across email, shared drives, and ad hoc spreadsheets. This causes:
- Slow request fulfillment and document matching,
- Weak traceability for findings,
- Repetitive analyst work,
- Hard-to-audit decisions.

This platform addresses those issues with:
- Structured project workspaces,
- Role-aware visibility,
- AI analysis grounded in uploaded evidence,
- Human-in-the-loop review and audit trails.

---

## 3) Target Users and Access Model

### User Roles (execution permissions)
Defined in `backend/core/models.py` and mapped in `backend/core/permissions.py`:
- `admin`
- `buy_side_legal`
- `buy_side_tax`
- `buy_side_commercial`
- `sell_side`

### Analyst Perspectives (AI reasoning lens)
Defined in `backend/core/models.py` (`Perspective`) and used in role prompts in `backend/modules/agent/pipeline.py`:
- `vc_analyst`, `forensic_accountant`, `investment_banker`, `tech_lead`, etc.

### Auth and identity
- JWT bearer auth (`backend/core/security.py`, `backend/main.py`)
- Google token auth endpoint (`/api/auth/google`)
- Email verification + reset flow (`/api/auth/verify-email`, `/forgot-password`, `/reset-password`)

---

## 4) End-to-End Workflow (System Flow)

1. **User authentication**
   - Frontend login/register pages call auth APIs through `frontend/src/api/client.ts`.
   - Token persisted in browser and attached on requests.

2. **Project setup**
   - Create/select project (`/api/projects`).
   - Team invitations/roles managed via project team APIs.

3. **Document ingestion**
   - Upload to `/api/documents/upload` (XHR in frontend for progress).
   - Storage written via `backend/core/storage.py`.
   - `Document` row created with processing status.

4. **Background indexing**
   - `_process_document_bg` in `backend/main.py`:
     - extraction (`backend/modules/ocr/processor.py`)
     - chunking (`backend/modules/ocr/chunker.py`)
     - embedding/upsert (`backend/modules/ocr/vector_store.py`)
     - chunk rows persisted.

5. **AI query**
   - User asks question in dashboard/chat.
   - Backend executes `run_pipeline()` (`backend/modules/agent/pipeline.py`).
   - Query + pipeline steps persisted.

6. **Review and decision**
   - Results shown in dashboard/reports/charts.
   - Reviewer can approve/reject/edit (`/api/queries/{query_id}/review`).
   - Recent review feedback is injected into future prompts for same project context.

---

## 5) Architecture (High-Level)

```mermaid
flowchart LR
  FE[Frontend: React + Vite] -->|REST /api + JWT| BE[Backend: FastAPI]
  BE --> DB[(PostgreSQL / Supabase)]
  BE --> FS[(Supabase Storage)]
  BE --> VS[(Pinecone Vector DB)]
  BE --> LLM[Groq Llama 3.3 70B]

  FS --> OCR[OCR + Extraction]
  OCR --> CH[Semantic Chunking]
  CH --> EMB[Embeddings: all-MiniLM-L6-v2]
  EMB --> VS
  VS --> PIPE[AI Pipeline]
  PIPE --> DB
```

---

## 6) Core Modules (What + Why + How)

## Module A - Virtual Data Room
- **What:** Upload, foldering, search, versions, preview, processing lifecycle.
- **Why:** Centralized evidence repository for DD.
- **How:**
  - Models: `Document`, `Folder`, `Chunk` in `backend/core/models.py`
  - Endpoints: document/folder routes in `backend/main.py`
  - UI: `frontend/src/pages/DataRoomPage.tsx`, `frontend/src/components/doc/DocumentViewer.tsx`

**Interview question likely:**  
How do you ensure uploaded files become searchable for AI?  
**Good answer:**  
Upload triggers background OCR/chunk/embed/index flow and persists chunk metadata with document/page traceability.

## Module B - Auth + Authorization
- **What:** Registration/login/OAuth and role-scoped access.
- **Why:** M&A data sensitivity requires strict access controls.
- **How:**
  - JWT creation/validation in `backend/core/security.py`
  - Current-user dependency in `backend/main.py` (`get_current_user`)
  - Role/workstream mapping in `backend/core/permissions.py`

**Interview question likely:**  
How is project-level role enforcement implemented?  
**Good answer:**  
`get_user_project_role` resolves membership and owner fallback; routes filter by role/workstream and guard restricted actions.

## Module C - Requests + Q&A
- **What:** DD request list and AI Q&A workflow.
- **Why:** Structured information requests are the backbone of DD.
- **How:**
  - Request item model/API in `backend/core/models.py` + `backend/main.py`
  - Frontend request management in `frontend/src/components/requestlist/RequestListSection.tsx`
  - Q&A orchestration in `frontend/src/store/analysisStore.ts`

**Interview question likely:**  
How do requests connect to documents and analysis?  
**Good answer:**  
Request items can be linked to uploaded docs (`request_item_id`) and audited against indexed corpus.

## Module D - AI Pipeline
- **What:** Multi-step pipeline from query refinement to structured output.
- **Why:** Better retrieval quality and reduced hallucination.
- **How:**
  - `run_pipeline()` in `backend/modules/agent/pipeline.py`
  - Step log persistence in `PipelineStep` table
  - Response returned with `structured_answer`, `audit`, `completeness`, `sources`

**Interview question likely:**  
How do you prevent unsupported AI claims?  
**Good answer:**  
Evidence-only rules, retrieval-first context, completeness gate, audit step, and required source references in structured output.

## Module E - Risk Detection
- **What:** Per-answer red flags + project-level risk score.
- **Why:** DD needs prioritization of high-impact issues.
- **How:**
  - LLM flags severity in structured output
  - Aggregation in `project_insights` (`backend/main.py`) uses weighted severity scoring

**Interview question likely:**  
Is risk fully model-driven or rule-driven?  
**Good answer:**  
Hybrid: extraction is LLM-driven, while final project risk score is deterministic weighted aggregation.

## Module F - Audit & Activity Tracking
- **What:** Coverage audit, DD tests, test routines, action logs.
- **Why:** Enterprise traceability and governance.
- **How:**
  - Audit route `/api/audit/project/{project_id}` in `backend/main.py`
  - Models: `AuditLog`, `AuditResult`, `DDTestResult`, `TestRoutine`
  - UI pages: `frontend/src/pages/AuditPage.tsx`, `frontend/src/pages/AuditTrailPage.tsx`

**Interview question likely:**  
How do you measure request-list completeness?  
**Good answer:**  
Each item is classified as satisfied/partial/missing with score formula `(satisfied + 0.5*partial) / total * 100`.

## Module G - Collaboration
- **What:** Team members, invites, role-aware settings, answer review.
- **Why:** Due diligence is a multi-party process.
- **How:**
  - `ProjectMember`, `ProjectInvite` tables
  - Team/invite APIs and review endpoint in `backend/main.py`
  - Team UX in `frontend/src/pages/TeamPage.tsx`

**Interview question likely:**  
How does the system learn from reviewer corrections?  
**Good answer:**  
Recent rejected/edited query feedback is pulled from DB and appended into future prompt context.

---

## 7) AI Pipeline Deep Dive (Technical)

Pipeline file: `backend/modules/agent/pipeline.py`

1. `step_rewrite_query`
   - Expands terse queries and decomposes complex asks into sub-questions.

2. `step_classify_complexity`
   - Labels query as `simple` or `complex`.

3. `step_retrieve`
   - Uses vector search from `backend/modules/ocr/vector_store.py`.

4. `step_check_completeness`
   - Completeness score and threshold gate:
   - `simple=0.35`, `complex=0.50`.

5. `step_think`
   - Role-based analysis using retrieved source context and language hints.

6. `step_audit`
   - Checks consistency and evidence alignment.

7. `step_structure_output`
   - Produces stable JSON contract for frontend rendering.

Persisted artifacts:
- `Query` row (status, confidence, structured answer, sources)
- `PipelineStep` rows (status/duration/input-output summaries)

---

## 8) Data Model and Relationships (Core)

Primary schema file: `backend/core/models.py`

- `users` -> owns/joins projects
- `projects` -> parent for documents, requests, conversations, audits, finance datasets
- `project_members` -> many-to-many user/project roles
- `documents` -> indexed into `chunks`
- `queries` -> linked to `pipeline_steps`
- `request_items` -> audited and optionally linked to uploaded documents
- `audit_logs`, `audit_results`, `dd_test_results` -> governance and quality evidence

---

## 9) Tech Stack and Rationale

### Frontend
- React + TypeScript + Vite (`frontend/package.json`)
- Router guards and lazy routes (`frontend/src/App.tsx`)
- Zustand for app orchestration (`frontend/src/store/analysisStore.ts`)
- API client wrapper with retry and auth handling (`frontend/src/api/client.ts`)

### Backend
- FastAPI async monolith (`backend/main.py`)
- SQLAlchemy async session management (`backend/core/database.py`)
- Env-driven config (`backend/core/config.py`)

### AI/RAG
- OCR/multi-format extraction (`backend/modules/ocr/processor.py`)
- semantic chunking (`backend/modules/ocr/chunker.py`)
- local embeddings (`sentence-transformers`)
- Pinecone retrieval with local fallback (`backend/modules/ocr/vector_store.py`)
- Groq-hosted LLM analysis pipeline (`backend/modules/agent/pipeline.py`)

---

## 10) Performance, Reliability, and Quality Controls

### Existing controls
- Background document processing (non-blocking uploads)
- Query step telemetry for visibility
- Completeness gate before final answer
- Audit + human review loop
- Frontend lazy-loading routes and React Query cache defaults

### Current limitations
- Monolithic backend route file (`backend/main.py`) increases maintenance complexity
- No visible migration framework in repo (startup uses `create_all`)
- Throughput constraints possible under high query concurrency without job queue separation

---

## 11) Security and Compliance Notes

- JWT bearer auth and password hashing in core security module.
- VDR controls include watermark and download restrictions per role.
- Review/audit metadata provides accountability trails.
- CORS is currently broad (`allow_origins=["*"]`) in backend startup and should be tightened in production.

---

## 12) Interview Talk Track (Suggested)

Use this as a concise narrative:

1. **Open with architecture:** frontend SPA + FastAPI backend + RAG pipeline + Supabase/Pinecone.
2. **Explain DD workflow:** upload -> index -> ask -> structured answer -> review.
3. **Emphasize trust controls:** completeness gate, audit step, source citations, review loop.
4. **Show business value:** faster due diligence, standardized outputs, traceability.
5. **Acknowledge trade-offs:** monolithic API file now, with clear modularization path.

---

## 13) Likely Interview Questions by Module

### Auth / Security
- How do you prevent unauthorized project access?
- How do you handle token expiry and invalid sessions on frontend?

### VDR / Ingestion
- How do you process mixed document formats?
- What happens when OCR fails?

### AI Pipeline
- Why did you separate rewrite/retrieve/completeness/audit?
- How do you measure answer quality?

### Data / Schema
- Why this schema shape for queries and pipeline steps?
- How do you support auditability from a database perspective?

### Scalability
- What would you refactor first for 10x traffic?
- How would you decouple heavy AI jobs?

### Product / DD Domain
- How do buy-side and sell-side workflows differ in permissions and UX?
- How do risk scores map to analyst decisions?

---

## 14) Next Technical Improvements (Roadmap)

1. Split backend into domain routers/services.
2. Add migration framework (Alembic) with versioned schema.
3. Move heavy OCR/LLM tasks to worker queue.
4. Add automated prompt/retrieval evaluation tests.
5. Add stronger observability around latency, cost, and failure modes.

---

## 15) Quick Run Commands

From repo root:

```bash
# backend
python -m venv .venv
# activate venv (OS-specific)
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000

# frontend
cd frontend
npm install
npm run dev
```

Environment template:
- `/.env.example`

