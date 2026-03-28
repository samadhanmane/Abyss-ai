# AI DD — AI-Powered M&A Due Diligence Platform

An intelligent document analysis platform for mergers & acquisitions due diligence. Upload financial documents, get role-specific AI analysis with structured findings, risk scores, and source citations — not chatbot text.

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│              FRONTEND (React 18 + TypeScript + Vite)         │
│  SignIn → Role Select → Projects → Upload → Dashboard/Chat   │
│  UI: shadcn/ui + Tailwind CSS | State: Zustand + React Query │
└────────────────────────────┬─────────────────────────────────┘
                             │ REST API (JWT Auth)
┌────────────────────────────▼─────────────────────────────────┐
│                    BACKEND (FastAPI + async)                 │
│                                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐   │
│  │   Auth   │ │ Projects │ │   DMS    │ │ Conversations  │   │
│  │  Module  │ │  Module  │ │  Module  │ │   & Queries    │   │
│  └──────────┘ └──────────┘ └────┬─────┘ └──────┬─────────┘   │
│                                 │               │            │
│  ┌──────────────────────────────▼───────────────▼───────────┐│
│  │            OCR → Chunker → Embeddings → Vector Store     ││
│  │     (PyMuPDF/Tesseract → Semantic Split → Pinecone)      ││
│  └──────────────────────────────────────────────────────────┘│
│                                                              │
│  ┌──────────────────────────────────────────────────────────┐│
│  │            AI PIPELINE (8-Step State Machine)            ││
│  │  Rewrite → Classify Complexity → Retrieve → Completeness ││
│  │  → Think (Groq Llama 3.3 70B) → Audit → Structure → Done ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
         │              │              │
    ┌────▼────┐   ┌────▼─────┐  ┌────▼──────┐
    │PostgreSQL│   │ Pinecone │  │   Redis   │
    │(metadata)│   │(vectors) │  │  (cache)  │
    └─────────┘   └──────────┘  └───────────┘
```

## Tech Stack

| Layer | Technology | Details |
|-------|-----------|---------|
| **Frontend** | React 18.3 + TypeScript 5.8 | Vite 8, SWC transpiler |
| **UI** | shadcn/ui + Tailwind CSS 3.4 | Radix UI primitives, Framer Motion animations |
| **State** | Zustand 5.0 + TanStack React Query 5 | Client state + server cache |
| **Charts** | Recharts 2.15 | Risk gauges, confidence rings, bar/line combos |
| **Forms** | React Hook Form 7 + Zod | Schema-validated inputs |
| **Backend** | FastAPI 0.115 + Uvicorn | Fully async (SQLAlchemy AsyncSession + asyncpg) |
| **LLM** | Groq — Llama 3.3 70B Versatile | Tiered complexity: simple vs complex queries |
| **Embeddings** | sentence-transformers (all-MiniLM-L6-v2) | 384-dim, local, no API cost |
| **Vector DB** | Pinecone (serverless) | Local in-memory fallback for dev |
| **OCR** | PyMuPDF + Tesseract | Digital + scanned PDFs, images |
| **Documents** | python-docx, pandas + openpyxl | Word, Excel, CSV support |
| **Database** | PostgreSQL 16 | Async via asyncpg |
| **Cache** | Redis 7 | Session & query caching |
| **Auth** | JWT (python-jose) + bcrypt | 8-hour token expiry |
| **Testing** | Vitest + Playwright | Unit + E2E |

## Query Pipeline (8 Steps)

```
User Question
     │
     ▼
┌──────────────────┐
│ 1. REWRITE       │  Groq rewrites query for better retrieval
│    QUERY         │  + decomposes into sub-questions if complex
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 2. CLASSIFY      │  Determines "simple" vs "complex"
│    COMPLEXITY    │  Sets completeness threshold (0.2 vs 0.4)
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 3. RETRIEVE      │  Vector search across all project documents
│    DOCUMENTS     │  Top 10 chunks by cosine similarity
└────────┬─────────┘
         ▼
┌──────────────────┐     ┌──────────────────────┐
│ 4. CHECK         │─NO──▶ ASK FOR MORE DATA   │
│    COMPLETENESS  │     │ Return to user       │
└───────┬──────────┘     └──────────────────────┘
        │YES
        ▼
┌──────────────────┐
│ 5. THINK         │  Deep analysis with role-specific prompt
│    (Groq LLM)   │  Every claim must cite [Source: file, Page X]
└────────┬─────────┘
         ▼
┌──────────────────┐     ┌──────────────────────┐
│ 6. AUDIT         │─FAIL▶ FLAG & RETURN       │
│    (Halluc. chk) │     │ Mark unsupported     │
└───────┬──────────┘     └──────────────────────┘
        │PASS
        ▼
┌──────────────────┐
│ 7. STRUCTURE     │  Convert to JSON: findings, red flags,
│    OUTPUT        │  metrics, recommendations, sources
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 8. COMPLETE      │  Save all results + pipeline steps to DB
│                  │  Track total execution time
└────────┬─────────┘
         ▼
    Structured Visual Response
    (findings, risk gauges, charts — not chatbot text)
```

**Key design decisions:**
- **Tiered complexity** — Simple factual queries skip the LLM completeness gate; complex multi-factor queries require strict data coverage
- **Role-specific prompts** — Each of the 8 analyst roles gets a tailored system prompt shaping how findings are framed
- **Citation enforcement** — Every claim must cite `[Source: filename, Page X]`; unsupported claims are flagged by the audit step
- **Full traceability** — Every pipeline step is logged to PostgreSQL with input/output summaries and duration

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- Docker & Docker Compose
- Tesseract (optional, for scanned image OCR)

### Setup

```bash
# 1. Clone and enter project
git clone <repo-url> && cd AI-Due-Diligence

# 2. Run setup (installs Python venv + Node modules + Docker services)
./setup.sh

# 3. Configure API keys
cp .env.example .env
nano .env
# Required: GROQ_API_KEY=gsk_...
# Optional: PINECONE_API_KEY=... (falls back to local vector store)

# 4. Start backend
source .venv/bin/activate
uvicorn backend.main:app --reload --port 8000

# 5. Start frontend (new terminal)
cd frontend && npm run dev

# 6. Open http://localhost:5173
#    API docs at http://localhost:8000/docs
```

## User Flow

1. **Register / Sign In** — Create account or log in (JWT-based auth)
2. **Select Role** — Choose your analytical perspective:
   - VC Analyst, Forensic Accountant, Investment Banker
   - Tech Lead, Corp Lawyer, Ops Expert, Strategy Consultant, Admin
3. **Create Project** — Name your deal / target company with industry and deal type
4. **Upload Documents** — Drag & drop PDFs, DOCX, XLSX, CSV, images, or plain text
5. **Process Documents** — OCR extracts text → semantic chunking → embed → index in Pinecone
6. **Ask Questions** — Natural language due diligence questions in branching conversations
7. **Get Structured Results** — Visual findings, risk scores, confidence metrics, red flags, and cited sources
8. **Explore Pipeline** — View the 8-step analysis pipeline with per-step timing and status

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string (async: `asyncpg`) |
| `REDIS_URL` | Yes | Redis connection string |
| `JWT_SECRET` | Yes | Secret key for signing JWT tokens |
| `JWT_ALGO` | No | JWT algorithm (default: `HS256`) |
| `JWT_EXPIRE_MIN` | No | Token expiry in minutes (default: `480`) |
| `GROQ_API_KEY` | Yes | Groq API key for Llama 3.3 70B |
| `LLM_MODEL` | No | LLM model name (default: `llama-3.3-70b-versatile`) |
| `EMBEDDING_MODEL` | No | Embedding model (default: `all-MiniLM-L6-v2`) |
| `EMBEDDING_DIM` | No | Vector dimensions (default: `384`) |
| `PINECONE_API_KEY` | No | Pinecone API key (falls back to local store) |
| `PINECONE_INDEX` | No | Pinecone index name (default: `aidd-docs`) |
| `PINECONE_CLOUD` | No | Pinecone cloud provider (default: `aws`) |
| `PINECONE_REGION` | No | Pinecone region (default: `us-east-1`) |
| `UPLOAD_DIR` | No | File upload directory (default: `./uploads`) |
| `MAX_FILE_MB` | No | Max file size in MB (default: `100`) |

## API Endpoints

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in (returns JWT + user) |
| GET | `/api/auth/me` | Current user info |
| PUT | `/api/auth/role` | Switch analytical role |

### Projects
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/projects` | Create project |
| GET | `/api/projects` | List user's projects |
| GET | `/api/projects/{id}` | Project details + document/query counts |

### Documents
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/documents/upload` | Upload file (multipart) |
| POST | `/api/documents/{id}/process` | Trigger OCR + chunk + embed + index |
| GET | `/api/documents/project/{id}` | List documents with status |
| GET | `/api/documents/{id}/content` | Get full extracted text by page |
| DELETE | `/api/documents/{id}` | Remove from Pinecone, DB, and filesystem |

### Conversations
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/conversations/project/{id}` | List conversation branches |
| POST | `/api/conversations` | Create new conversation |
| PUT | `/api/conversations/{id}` | Rename conversation |
| DELETE | `/api/conversations/{id}` | Delete conversation + its queries |
| GET | `/api/conversations/{id}/queries` | Get query history for conversation |

### Queries & Analysis
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/queries` | Submit question (runs full 8-step pipeline) |
| GET | `/api/queries/project/{id}` | List all project queries |
| GET | `/api/queries/{id}` | Query detail + pipeline steps |

### Pipeline & Stats
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/pipeline/status/{id}` | Real-time pipeline step tracker |
| GET | `/api/stats/project/{id}` | Document, chunk, query counts + avg confidence |
| GET | `/api/stats/project/{id}/insights` | Aggregate findings, red flags, risk score, audit rate |
| GET | `/health` | Server health check |

## Database Schema (10 Tables)

| Table | Purpose |
|-------|---------|
| **users** | Accounts with role-based access (8 roles) |
| **projects** | Deal/target company containers with industry & deal type |
| **documents** | Uploaded files with OCR status lifecycle (uploaded → processing → indexed → failed) |
| **chunks** | Indexed text segments with Pinecone IDs and page numbers |
| **conversations** | Chat thread branches per project/user |
| **queries** | Questions + full pipeline state (rewritten query, completeness, raw/structured answers, audit results) |
| **pipeline_steps** | Granular step-by-step tracking with input/output JSON and duration |
| **audit_logs** | Who did what, when, with IP address |

**Enums:** `UserRole` (8 roles), `DocStatus` (4 states), `QueryStatus` (9 states)

## File Structure

```
AI-Due-Diligence/
├── backend/
│   ├── core/
│   │   ├── config.py              # Pydantic settings from .env
│   │   ├── database.py            # Async SQLAlchemy engine & session
│   │   ├── models.py              # 10 SQLAlchemy models + enums
│   │   └── security.py            # JWT creation/verification + bcrypt
│   ├── modules/
│   │   ├── ocr/
│   │   │   ├── processor.py       # PDF/image/DOCX/Excel text extraction
│   │   │   ├── chunker.py         # Semantic chunking (1200 chars, 150 overlap)
│   │   │   └── vector_store.py    # Pinecone upsert/search + local fallback
│   │   └── agent/
│   │       └── pipeline.py        # 8-step analysis state machine + role prompts
│   └── main.py                    # FastAPI app — all routes + middleware
├── frontend/
│   ├── src/
│   │   ├── pages/                 # 7 pages (SignIn, SignUp, RoleSelect, Projects, Upload, Dashboard, NotFound)
│   │   ├── components/
│   │   │   ├── layout/            # Sidebar, TopBar
│   │   │   ├── upload/            # UploadZone, FileCard, LinkInput
│   │   │   ├── report/            # ReportSection, StatsSummary, RiskSummary, PipelineTracker
│   │   │   ├── chat/              # ChatSection, ChatInput, ChatMessage, StructuredAnswer, InlineGraph
│   │   │   ├── charts/            # RiskGauge, ConfidenceRing, BarLineCombo, DistributionChart
│   │   │   ├── doc/               # DocumentViewer (page nav + search highlighting)
│   │   │   └── ui/                # shadcn/ui component library
│   │   ├── api/
│   │   │   └── client.ts          # REST client — all endpoints + TypeScript interfaces
│   │   ├── store/
│   │   │   └── analysisStore.ts   # Zustand store (auth, projects, documents, conversations, queries, chat)
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── types/                 # TypeScript type definitions
│   │   └── lib/                   # Utility functions
│   ├── index.html
│   ├── vite.config.ts             # Dev server + API proxy to :8000
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
├── docker-compose.yml             # PostgreSQL 16 + Redis 7
├── requirements.txt               # Python dependencies
├── .env.example                   # Configuration template
├── setup.sh                       # One-click setup script
└── README.md
```

## Key Design Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| LLM | Groq (Llama 3.3 70B) | Fast inference, strong reasoning, tiered complexity support |
| Embeddings | sentence-transformers (local) | Free, fast, 384-dim, no API cost |
| Vector DB | Pinecone (serverless) | Managed, free tier, local fallback for dev |
| OCR | PyMuPDF + Tesseract | Handles both digital and scanned PDFs at zero cost |
| Frontend | React + TypeScript + shadcn/ui | Type safety, accessible components, Tailwind styling |
| State | Zustand + React Query | Lightweight client state + server-state caching |
| Charts | Recharts | Composable, React-native charting for risk/confidence visuals |
| Database | PostgreSQL (async) | Full audit trail, pipeline step tracking, conversation history |
| Auth | JWT + bcrypt | Stateless, 8-hour tokens, role-based access |
| Fallbacks | Local vector store, fitz OCR | Works fully offline for development/testing |

## Development

```bash
# Run frontend tests
cd frontend && npm run test

# Run E2E tests
cd frontend && npx playwright test

# Build for production
cd frontend && npm run build    # Outputs to dist/

# API documentation (auto-generated)
# Visit http://localhost:8000/docs when backend is running
```

## License

Private — All rights reserved.
