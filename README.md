---
title: ABYSS AI DD
emoji: 🌊
colorFrom: blue
colorTo: indigo
sdk: docker
pinned: false
---

# ABYSS — AI-Powered M&A Due Diligence Virtual Data Room

A multi-party Virtual Data Room (VDR) platform for mergers & acquisitions due diligence. Upload documents, get perspective-specific AI analysis with structured findings, risk scores, and source citations. Supports Buy Side, Sell Side, and Admin workflows with role-based access, request lists, audit trails, and Human-in-the-Loop review.

**Live:** [Frontend (Vercel)](https://abyss-ai-dd.vercel.app) | [Backend (HF Spaces)](https://sameerinfinity-ai-dd.hf.space)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                FRONTEND (React 18 + TypeScript + Vite 8)        │
│  Auth → Perspective → Projects → Data Room / Q&A / Audit       │
│  UI: shadcn/ui + Tailwind  |  State: Zustand + React Query     │
│  Theme: Ocean/abyss dark + light toggle                        │
└─────────────────────────┬───────────────────────────────────────┘
                          │ REST API (JWT Auth)
┌─────────────────────────▼───────────────────────────────────────┐
│                   BACKEND (FastAPI + async)                      │
│                                                                  │
│  Auth ─ Projects ─ Teams ─ Documents ─ Requests ─ Queries       │
│  Folders ─ DD Tests ─ Custom Routines ─ Planning ─ Export       │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │         OCR → Chunker → Embeddings → Vector Store          │  │
│  │    (PyMuPDF / Tesseract → Semantic Split → Pinecone)       │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              AI PIPELINE (8-Step State Machine)             │  │
│  │  Rewrite → Classify → Retrieve → Completeness              │  │
│  │  → Think (Groq Llama 3.3 70B) → Audit → Structure → Done  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Audit Trail Middleware — logs all actions with user/IP     │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
         │                │                 │
   ┌─────▼──────┐  ┌──────▼───────┐  ┌─────▼──────────┐
   │ Supabase   │  │   Pinecone   │  │ Supabase       │
   │ PostgreSQL │  │  (vectors)   │  │ Storage (files) │
   └────────────┘  └──────────────┘  └────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18.3 + TypeScript + Vite 8 (SWC) |
| **UI** | shadcn/ui + Tailwind CSS + Radix UI + Framer Motion |
| **State** | Zustand 5 + TanStack React Query 5 |
| **Forms** | React Hook Form 7 + Zod validation |
| **Export** | jsPDF + html2canvas (PDF), docx/xlsx server-side |
| **Backend** | FastAPI 0.115 + Uvicorn (fully async) |
| **Database** | Supabase PostgreSQL (SQLAlchemy AsyncSession + asyncpg) |
| **File Storage** | Supabase Storage (with local fallback) |
| **LLM** | Groq — Llama 3.3 70B Versatile |
| **Embeddings** | sentence-transformers (all-MiniLM-L6-v2), 384-dim, local |
| **Vector DB** | Pinecone serverless (local in-memory fallback) |
| **OCR** | PyMuPDF + Tesseract (digital + scanned PDFs, images) |
| **Auth** | JWT (python-jose) + bcrypt + Google OAuth |
| **Email** | Resend (verification + password reset) |

## Key Features

### Multi-Party VDR
- **3 project roles:** Admin, Buy Side (Legal / Tax / Commercial sub-roles), Sell Side
- **2 invite codes per project:** `BUY-xxx` and `SELL-xxx` — code determines side automatically
- **Role-based permissions:** Each role sees only relevant workstreams and features
- **Team management:** View members, invite codes, role badges

### 8 Analyst Perspectives
Chosen once after signup, changeable anytime from the sidebar. Shapes how AI analyses documents:

| Perspective | Focus Areas |
|------------|-------------|
| **VC Analyst** | Valuation, market sizing, unit economics, founder risk, cap table |
| **Forensic Accountant** | Financial irregularities, fraud detection, earnings management |
| **Investment Banker** | Deal structure, comparable analysis, synergies, transaction risks |
| **Tech Lead** | Architecture, security, tech debt, IP risks, infrastructure |
| **Corporate Lawyer** | Contracts, compliance, litigation, change-of-control clauses |
| **Ops Expert** | Supply chain, processes, scalability, key person dependencies |
| **Strategy Consultant** | Market positioning, competitive dynamics, growth strategy |
| **Tax Strategist** | Tax structure, transfer pricing, cross-border exposure, R&D credits |

### Document Management
- Upload PDFs, DOCX, XLSX, CSV, images, plain text
- Nested folder upload (preserves directory structure)
- Document versioning (detects same-name re-uploads)
- AI auto-tagging by content type
- Full-text search across all documents
- Language detection (responds in document language: EN, DE, FR, etc.)

### AI Analysis Pipeline (8 Steps)
1. **Rewrite Query** — Optimizes for better retrieval + decomposes into sub-questions
2. **Classify Complexity** — Simple vs complex, sets completeness threshold
3. **Retrieve Documents** — Vector search across project documents (top 10 chunks)
4. **Check Completeness** — Enough data? If not, tells user what's missing
5. **Think** — Deep analysis with perspective-specific prompt, every claim cited
6. **Audit** — Hallucination check, flags unsupported claims
7. **Structure Output** — JSON: findings, red flags, metrics, recommendations, sources
8. **Complete** — Save results + pipeline steps to DB with timing

### Human-in-the-Loop Review
- Every AI output gets a review banner: Approve / Edit / Reject
- Applies to Q&A answers, DD test results, and audit findings
- Reviewer name + timestamp + notes stored for compliance

### Request List
- Buy side creates document requests by workstream (Legal / Tax / Commercial)
- Sell side uploads documents directly against each request
- Import request lists from text files
- Status tracking: Requested → Uploaded → Under Review → Approved

### Audit & Compliance
- **Completeness Audit** — AI checks if all required DD areas are covered
- **Per-Field Tests** — Individual due diligence tests with pass/fail/warning scoring
- **Custom Routines** — User-defined test prompts run against the document corpus
- **Activity Log** — Full audit trail: who did what, when, from which IP
- **Cookie Consent + Privacy Policy** (GDPR)

### Interactive Planning
- AI-guided audit planning dialog
- Generates structured DD work plan based on project context

### Export
- **PDF** — Full report with editable executive summary
- **DOCX** — Word document with structured findings
- **XLSX** — Spreadsheet with all test results and data

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Sign In | `/signin` | Email/password + Google OAuth |
| Sign Up | `/signup` | Registration with password strength meter |
| Perspective | `/role` | 8 analyst perspectives (shown once after first login) |
| Projects | `/projects` | Create, rename, delete, join via invite code |
| Q&A | `/dashboard` | AI query interface with branching conversations |
| Planning | `/planning` | Interactive audit planning dialog |
| Requests | `/requests` | Request list with workstream tabs + per-item upload |
| Data Room | `/dataroom` | File manager with folders, search, versions, tags |
| Audit | `/audit` | Completeness audit, per-field tests, custom routines |
| Activity Log | `/activity` | Full audit trail with human-readable actions |
| Upload | `/upload` | Drag & drop upload with progress tracking |
| Team | `/team` | Members list + BUY/SELL invite codes |
| Privacy | `/privacy` | GDPR privacy policy |

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 18+
- Tesseract (optional, for scanned image OCR)

### Setup

```bash
# 1. Clone
git clone https://github.com/SameerInfinity/AI-Due-Diligence.git
cd AI-Due-Diligence

# 2. Backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 3. Frontend
cd frontend && npm install && cd ..

# 4. Configure
cp .env.example .env
# Edit .env with your keys:
#   DATABASE_URL        — Supabase PostgreSQL connection string
#   GROQ_API_KEY        — Groq API key
#   PINECONE_API_KEY    — Pinecone API key (optional, has local fallback)
#   SUPABASE_URL        — Supabase project URL
#   SUPABASE_SERVICE_KEY — Supabase service role key
#   JWT_SECRET          — Any random string for signing tokens

# 5. Run backend
uvicorn backend.main:app --reload --port 8000

# 6. Run frontend (new terminal)
cd frontend && npm run dev

# Open http://localhost:5173
# API docs at http://localhost:8000/docs
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection (async: `postgresql+asyncpg://...`) |
| `JWT_SECRET` | Yes | Secret key for JWT tokens |
| `GROQ_API_KEY` | Yes | Groq API key for Llama 3.3 70B |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Yes | Supabase service role key |
| `SUPABASE_BUCKET` | No | Storage bucket name (default: `documents`) |
| `PINECONE_API_KEY` | No | Pinecone API key (falls back to local vector store) |
| `PINECONE_INDEX` | No | Pinecone index name (default: `aidd-docs`) |
| `REDIS_URL` | No | Redis connection for caching |
| `EMBEDDING_MODEL` | No | Embedding model (default: `all-MiniLM-L6-v2`) |
| `UPLOAD_DIR` | No | Local upload directory (default: `./uploads`) |
| `MAX_FILE_MB` | No | Max file size in MB (default: `100`) |

## API Endpoints (50+)

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in (returns JWT) |
| POST | `/api/auth/google` | Google OAuth sign-in |
| GET | `/api/auth/me` | Current user info + perspective |
| PUT | `/api/auth/role` | Update project role |
| PUT | `/api/auth/perspective` | Set/change analyst perspective |
| GET | `/api/auth/verify-email` | Email verification |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset with token |

### Projects & Teams
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/projects` | Create project (generates BUY/SELL invite codes) |
| GET | `/api/projects` | List user's projects |
| PUT | `/api/projects/{id}` | Rename project |
| DELETE | `/api/projects/{id}` | Delete project |
| POST | `/api/projects/join` | Join via invite code |
| GET | `/api/projects/{id}/team` | List team members |
| GET | `/api/projects/{id}/my-role` | Get current user's role + features |

### Documents & Data Room
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/documents/upload` | Upload file (multipart) |
| POST | `/api/documents/{id}/process` | Trigger OCR + embed pipeline |
| GET | `/api/documents/project/{id}` | List documents with status |
| GET | `/api/documents/{id}/content` | Full extracted text by page |
| GET | `/api/documents/search/{project_id}` | Full-text search |
| DELETE | `/api/documents/{id}` | Remove from Pinecone + DB + storage |
| POST | `/api/folders` | Create folder |
| GET | `/api/folders/project/{id}` | List folders |

### Request List
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/requests` | Create request item |
| GET | `/api/requests/project/{id}` | List requests (filterable by workstream) |
| PUT | `/api/requests/{id}` | Update status/notes |
| POST | `/api/requests/import` | Import from text file |

### Queries & Conversations
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/queries` | Submit question (runs 8-step pipeline) |
| GET | `/api/queries/project/{id}` | List all project queries |
| PUT | `/api/queries/{id}/review` | Human-in-the-Loop review |
| POST | `/api/conversations` | Create conversation branch |
| GET | `/api/conversations/project/{id}` | List conversations |
| DELETE | `/api/conversations/{id}` | Delete conversation |

### Audit & DD Tests
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/audit/project/{id}` | Run completeness audit |
| GET | `/api/dd-tests/project/{id}` | List DD test results |
| POST | `/api/dd-tests/run` | Run specific DD test |
| POST | `/api/dd-tests/routines` | Create custom test routine |
| POST | `/api/dd-tests/routines/{id}/run` | Run custom routine |

### Export & Stats
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/export/{project_id}/pdf` | Export PDF report |
| GET | `/api/export/{project_id}/docx` | Export DOCX report |
| GET | `/api/export/{project_id}/xlsx` | Export XLSX data |
| GET | `/api/stats/project/{id}` | Document, chunk, query counts |
| GET | `/api/stats/project/{id}/insights` | Aggregate findings + risk score |

## Database Schema (13 Tables)

| Table | Purpose |
|-------|---------|
| **users** | Accounts with perspective (8 types) + project role |
| **projects** | Deal containers with BUY/SELL invite codes, extended fields |
| **project_members** | Per-project role assignments (admin/buy/sell) |
| **documents** | Files with versioning, tags, language, OCR status lifecycle |
| **chunks** | Indexed text segments with Pinecone IDs + page numbers |
| **folders** | Nested folder structure for data room |
| **conversations** | Chat thread branches per project/user |
| **queries** | Questions + full pipeline state + Human-in-the-Loop review |
| **pipeline_steps** | Step-by-step tracking with I/O + duration |
| **request_items** | DD request list items with workstream + status |
| **dd_test_results** | Due diligence test pass/fail/warning with findings |
| **test_routines** | User-defined custom test prompts |
| **audit_logs** | Full activity trail: who, what, when, IP |

**Enums:** `UserRole` (5), `Perspective` (8), `Workstream` (4), `DocStatus` (4), `QueryStatus` (9), `RequestStatus` (5), `Severity` (5)

## Deployment

### Backend — HuggingFace Spaces (Docker)
```bash
git remote add hf https://huggingface.co/spaces/<user>/<space>
git push hf main
```

### Frontend — Vercel
```bash
cd frontend
npx vercel --prod
```

Set `VITE_API_URL` environment variable in Vercel to point to your backend URL.

## File Structure

```
AI-Due-Diligence/
├── backend/
│   ├── core/
│   │   ├── config.py          # Pydantic settings from .env
│   │   ├── database.py        # Async SQLAlchemy engine + session
│   │   ├── models.py          # 13 models + 7 enums
│   │   ├── security.py        # JWT + bcrypt
│   │   ├── permissions.py     # Role → workstream/feature mapping
│   │   ├── storage.py         # Supabase Storage + local fallback
│   │   └── email.py           # Resend email service
│   ├── modules/
│   │   ├── ocr/
│   │   │   ├── processor.py   # PDF/image/DOCX/Excel text extraction
│   │   │   ├── chunker.py     # Semantic chunking (1200 chars, 150 overlap)
│   │   │   └── vector_store.py # Pinecone upsert/search + local fallback
│   │   └── agent/
│   │       └── pipeline.py    # 8-step analysis + 8 perspective prompts
│   └── main.py                # FastAPI app — 50+ endpoints + middleware
├── frontend/
│   ├── src/
│   │   ├── pages/             # 19 pages
│   │   ├── components/
│   │   │   ├── layout/        # NavSidebar, TopBar, ProjectLayout
│   │   │   ├── ocean/         # Particle canvas + depth effects
│   │   │   ├── report/        # Stats, risk, confidence, pipeline tracker
│   │   │   ├── chat/          # Chat interface + structured answers
│   │   │   ├── analysis/      # SWOT, sentiment views
│   │   │   ├── requestlist/   # Request list with workstream tabs
│   │   │   ├── upload/        # Upload zone, progress, file cards
│   │   │   ├── doc/           # Document viewer with page nav
│   │   │   └── ui/            # 50+ shadcn/ui + custom components
│   │   ├── api/client.ts      # REST client with retry + auth
│   │   ├── store/             # Zustand stores (auth + analysis)
│   │   └── hooks/             # useSmartPoll, useDocViewer, etc.
│   ├── vite.config.ts
│   └── package.json
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── README.md
```

## License

Private — All rights reserved.
