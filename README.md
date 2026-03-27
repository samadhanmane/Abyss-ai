# AI DD — AI-Powered M&A Due Diligence Platform

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
│  Login → Role Select → Dashboard → Documents → Analysis  │
└──────────────────────────┬──────────────────────────────┘
                           │ REST API
┌──────────────────────────▼──────────────────────────────┐
│                  BACKEND (FastAPI)                        │
│                                                          │
│  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌──────────────┐ │
│  │  Auth   │ │ Projects │ │  DMS    │ │  Queries     │ │
│  │ Module  │ │  Module  │ │ Module  │ │  (Pipeline)  │ │
│  └─────────┘ └──────────┘ └────┬────┘ └──────┬───────┘ │
│                                │              │          │
│  ┌─────────────────────────────▼──────────────▼────────┐│
│  │              OCR → Chunker → Vector Store           ││
│  │          (PyMuPDF/Tesseract → Semantic → Pinecone)  ││
│  └─────────────────────────────────────────────────────┘│
│                                                          │
│  ┌─────────────────────────────────────────────────────┐│
│  │              AI PIPELINE (LangGraph)                 ││
│  │  Rewrite → Retrieve → Completeness Check            ││
│  │  → Think (Claude) → Audit → Structure Output        ││
│  └─────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
         │              │              │
    ┌────▼────┐   ┌────▼─────┐  ┌────▼──────┐
    │PostgreSQL│   │ Pinecone │  │   Redis   │
    │(metadata)│   │(vectors) │  │  (cache)  │
    └─────────┘   └──────────┘  └───────────┘
```

## Query Pipeline Flow

```
User Question
     │
     ▼
┌─────────────────┐
│ 1. REWRITE      │ Claude rewrites query for better retrieval
│    QUERY        │ + decomposes into sub-questions if complex
└────────┬────────┘
         ▼
┌─────────────────┐
│ 2. RETRIEVE     │ Vector search across all project documents
│    DOCUMENTS    │ Using Pinecone (or local fallback)
└────────┬────────┘
         ▼
┌─────────────────┐     ┌─────────────────────┐
│ 3. CHECK        │──NO─▶│ ASK FOR MORE DATA  │
│    COMPLETENESS │     │ Return to user      │
└───────┬─────────┘     └─────────────────────┘
        │YES
        ▼
┌─────────────────┐
│ 4. THINK        │ Claude deep analysis with role-specific prompt
│    (Claude AI)  │ Every claim must cite source documents
└────────┬────────┘
         ▼
┌─────────────────┐     ┌─────────────────────┐
│ 5. AUDIT        │─FAIL▶│ FLAG & RE-ANALYZE  │
│    (No halluc.) │     │ Remove unsupported  │
└───────┬─────────┘     └─────────────────────┘
        │PASS
        ▼
┌─────────────────┐
│ 6. STRUCTURE    │ Convert to visual JSON:
│    OUTPUT       │ metrics, findings, red flags, charts
└────────┬────────┘
         ▼
    Structured Visual Response
    (not chatbot text)
```

## Quick Start

```bash
# 1. Clone and enter project
cd ai-dd

# 2. Run setup (installs everything)
./setup.sh

# 3. Edit your API keys
nano .env
# Add: ANTHROPIC_API_KEY=sk-ant-...
# Add: PINECONE_API_KEY=... (optional)

# 4. Start backend
source .venv/bin/activate
uvicorn backend.main:app --reload --port 8000

# 5. Start frontend (new terminal)
cd frontend && npm run dev

# 6. Open http://localhost:5173
```

## User Flow

1. **Login/Register** → Create account or sign in
2. **Select Role** → Choose your analytical perspective:
   - VC Analyst, Forensic Accountant, Investment Banker
   - Tech Lead, Corp Lawyer, Ops Expert, Strategy Consultant
3. **Create Project** → Name your deal / target company
4. **Upload Documents** → Drag & drop PDFs, DOCX, Excel, images
5. **Process Documents** → OCR → Chunk → Embed → Index in Pinecone
6. **Ask Questions** → Natural language due diligence questions
7. **Get Structured Results** → Visual findings, metrics, red flags, sources

## Key Decisions & Trade-offs

| Decision | Choice | Why |
|----------|--------|-----|
| AI Model | Claude (Anthropic) | Best reasoning, structured output, honest uncertainty |
| Vector DB | Pinecone | Managed, free tier, serverless, fast |
| Embedding | sentence-transformers (local) | Free, fast, good quality, no API cost |
| OCR | PyMuPDF + Tesseract | Free, handles both digital & scanned PDFs |
| Frontend | React (single JSX) | Simple to deploy, all features in one file |
| DB | PostgreSQL | Tracks everything: chunks, queries, pipeline steps |
| Fallback | Local vector store | Works without Pinecone for dev/testing |

## Database Schema

All pipeline activity is tracked in PostgreSQL:

- **users** — accounts with role-based access
- **projects** — deal/target company containers
- **documents** — uploaded files with OCR status
- **chunks** — indexed text segments with Pinecone IDs
- **queries** — every question + full pipeline state
- **pipeline_steps** — granular step-by-step tracking for LangGraph viz
- **audit_logs** — who did what when

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/auth/me | Current user |
| PUT | /api/auth/role | Switch analytical role |
| POST | /api/projects | Create project |
| GET | /api/projects | List projects |
| POST | /api/documents/upload | Upload files |
| POST | /api/documents/{id}/process | OCR + index |
| GET | /api/documents/project/{id} | List docs |
| POST | /api/queries | Run analysis pipeline |
| GET | /api/queries/project/{id} | List queries |
| GET | /api/queries/{id} | Full detail + pipeline steps |
| GET | /api/pipeline/status/{id} | Pipeline step tracker |
| GET | /api/stats/project/{id} | Dashboard stats |

## File Structure

```
ai-dd/
├── backend/
│   ├── core/
│   │   ├── config.py          # Settings from .env
│   │   ├── database.py        # Async SQLAlchemy
│   │   ├── models.py          # ALL database models
│   │   └── security.py        # JWT + password hashing
│   ├── modules/
│   │   ├── ocr/
│   │   │   ├── processor.py   # PDF/image/docx text extraction
│   │   │   ├── chunker.py     # Semantic chunking with metadata
│   │   │   └── vector_store.py# Pinecone + local fallback
│   │   └── agent/
│   │       └── pipeline.py    # LangGraph state machine (6 steps)
│   └── main.py                # FastAPI app with ALL routes
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Complete UI (all pages)
│   │   └── main.jsx           # React entry
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml         # PostgreSQL + Redis
├── requirements.txt           # Python deps
├── .env.example               # Config template
├── setup.sh                   # One-click setup
└── README.md
```
