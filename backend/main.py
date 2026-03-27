"""
AI DD Platform — Main FastAPI Application
All routes in one file for clarity. Split into routers for production.
"""
import os
import uuid
import json
import shutil
import asyncio
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, func

from backend.core.config import get_settings
from backend.core.database import get_db, engine, Base
from backend.core.security import hash_pw, verify_pw, create_token, decode_token
from backend.core.models import (
    User, UserRole, Project, Document, DocStatus, Chunk,
    Query, QueryStatus, PipelineStep, AuditLog
)

settings = get_settings()
app = FastAPI(title="AI DD Platform", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)

# Upload directory
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTS = {".pdf", ".docx", ".xlsx", ".xls", ".csv", ".tsv",
                ".jpg", ".jpeg", ".png", ".tiff", ".tif", ".bmp", ".txt", ".md"}


# ── Startup ────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


# ── Auth Dependency ────────────────────────────────────

async def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    if not creds:
        raise HTTPException(401, "Not authenticated")
    payload = decode_token(creds.credentials)
    if not payload:
        raise HTTPException(401, "Invalid token")
    result = await db.execute(select(User).where(User.id == payload["sub"]))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(401, "User not found")
    return user


# ── Schemas ────────────────────────────────────────────

class RegisterReq(BaseModel):
    email: str
    password: str
    full_name: str
    role: UserRole = UserRole.VC_ANALYST

class LoginReq(BaseModel):
    email: str
    password: str

class ProjectCreate(BaseModel):
    name: str
    company_name: Optional[str] = None
    industry: Optional[str] = None
    deal_type: Optional[str] = None
    description: Optional[str] = None

class QueryCreate(BaseModel):
    project_id: str
    question: str
    attachment_ids: Optional[list[str]] = None


# ══════════════════════════════════════════════════════
# AUTH ROUTES
# ══════════════════════════════════════════════════════

@app.post("/api/auth/register")
async def register(req: RegisterReq, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email already registered")
    user = User(
        email=req.email,
        hashed_password=hash_pw(req.password),
        full_name=req.full_name,
        role=req.role,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)
    token = create_token({"sub": str(user.id), "role": user.role.value})
    return {
        "token": token,
        "user": {"id": str(user.id), "email": user.email, "name": user.full_name, "role": user.role.value}
    }

@app.post("/api/auth/login")
async def login(req: LoginReq, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email))
    user = result.scalar_one_or_none()
    if not user or not verify_pw(req.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    token = create_token({"sub": str(user.id), "role": user.role.value})
    return {
        "token": token,
        "user": {"id": str(user.id), "email": user.email, "name": user.full_name, "role": user.role.value}
    }

@app.get("/api/auth/me")
async def me(user: User = Depends(get_current_user)):
    return {"id": str(user.id), "email": user.email, "name": user.full_name, "role": user.role.value}

@app.put("/api/auth/role")
async def update_role(role: str = Body(embed=False), user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        new_role = UserRole(role)
    except ValueError:
        raise HTTPException(400, f"Invalid role. Choose from: {[r.value for r in UserRole]}")
    user.role = new_role
    await db.flush()
    return {"role": new_role.value}


# ══════════════════════════════════════════════════════
# PROJECT ROUTES
# ══════════════════════════════════════════════════════

@app.post("/api/projects")
async def create_project(req: ProjectCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    project = Project(**req.model_dump(), owner_id=user.id)
    db.add(project)
    await db.flush()
    await db.refresh(project)
    return {"id": str(project.id), "name": project.name}

@app.get("/api/projects")
async def list_projects(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Project).where(Project.owner_id == user.id).order_by(Project.created_at.desc())
    )
    projects = result.scalars().all()
    return [
        {"id": str(p.id), "name": p.name, "company_name": p.company_name,
         "industry": p.industry, "deal_type": p.deal_type, "created_at": p.created_at.isoformat()}
        for p in projects
    ]

@app.get("/api/projects/{project_id}")
async def get_project(project_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Project).where(Project.id == project_id))
    p = result.scalar_one_or_none()
    if not p:
        raise HTTPException(404, "Project not found")

    # Get document count
    doc_count = await db.execute(
        select(func.count(Document.id)).where(Document.project_id == project_id)
    )
    # Get query count
    query_count = await db.execute(
        select(func.count(Query.id)).where(Query.project_id == project_id)
    )

    return {
        "id": str(p.id), "name": p.name, "company_name": p.company_name,
        "industry": p.industry, "deal_type": p.deal_type,
        "description": p.description,
        "document_count": doc_count.scalar() or 0,
        "query_count": query_count.scalar() or 0,
        "created_at": p.created_at.isoformat(),
    }


# ══════════════════════════════════════════════════════
# DOCUMENT ROUTES
# ══════════════════════════════════════════════════════

@app.post("/api/documents/upload")
async def upload_document(
    project_id: str = Form(...),
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(400, f"File type {ext} not allowed")

    content = await file.read()
    if len(content) > settings.MAX_FILE_MB * 1024 * 1024:
        raise HTTPException(400, f"File exceeds {settings.MAX_FILE_MB}MB limit")

    # Save file
    file_id = str(uuid.uuid4())
    proj_dir = UPLOAD_DIR / project_id
    proj_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{file_id}{ext}"
    filepath = proj_dir / filename
    with open(filepath, "wb") as f:
        f.write(content)

    doc = Document(
        project_id=project_id,
        filename=filename,
        original_name=file.filename,
        file_path=str(filepath),
        file_size=len(content),
        mime_type=file.content_type,
        uploaded_by=user.id,
    )
    db.add(doc)
    await db.flush()
    await db.refresh(doc)

    return {"id": str(doc.id), "filename": file.filename, "status": "uploaded", "size": len(content)}


@app.post("/api/documents/{doc_id}/process")
async def process_document(
    doc_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Process a document: OCR → chunk → embed → index in Pinecone."""
    result = await db.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(404, "Document not found")

    doc.status = DocStatus.PROCESSING
    await db.flush()

    try:
        # 1. Extract text
        from backend.modules.ocr.processor import extract_text
        extraction = extract_text(doc.file_path)

        doc.page_count = extraction["page_count"]
        doc.ocr_text_preview = extraction["full_text"][:500]

        # 2. Chunk
        from backend.modules.ocr.chunker import chunk_document
        chunks = chunk_document(
            full_text=extraction["full_text"],
            pages=extraction["pages"],
            document_id=str(doc.id),
            filename=doc.original_name,
        )

        # 3. Save chunks to DB
        for c in chunks:
            chunk_record = Chunk(
                document_id=doc.id,
                project_id=doc.project_id,
                chunk_index=c["metadata"]["chunk_index"],
                text=c["text"],
                page_number=c["metadata"]["page_number"],
                pinecone_id=f"{doc.project_id}:{c['chunk_id']}",
                char_count=c["metadata"]["char_count"],
            )
            db.add(chunk_record)

        # 4. Index in Pinecone
        from backend.modules.ocr.vector_store import upsert_chunks
        indexed = upsert_chunks(str(doc.project_id), chunks)

        doc.chunk_count = indexed
        doc.status = DocStatus.INDEXED
        await db.flush()

        return {
            "id": str(doc.id),
            "status": "indexed",
            "pages": extraction["page_count"],
            "chunks": indexed,
            "preview": extraction["full_text"][:300],
        }

    except Exception as e:
        doc.status = DocStatus.FAILED
        doc.error_message = str(e)
        await db.flush()
        raise HTTPException(500, f"Processing failed: {str(e)}")


@app.get("/api/documents/project/{project_id}")
async def list_documents(project_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Document).where(Document.project_id == project_id).order_by(Document.created_at.desc())
    )
    docs = result.scalars().all()
    return [
        {
            "id": str(d.id), "filename": d.original_name, "status": d.status.value,
            "page_count": d.page_count, "chunk_count": d.chunk_count,
            "file_size": d.file_size, "preview": (d.ocr_text_preview or "")[:200],
            "error": d.error_message,
            "created_at": d.created_at.isoformat(),
        }
        for d in docs
    ]


# ══════════════════════════════════════════════════════
# QUERY / ANALYSIS ROUTES — The main pipeline
# ══════════════════════════════════════════════════════

@app.post("/api/queries")
async def create_query(
    req: QueryCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Submit a question — triggers the full analysis pipeline.
    """
    query = Query(
        project_id=req.project_id,
        user_id=user.id,
        user_role=user.role,
        original_question=req.question,
        attachment_ids=req.attachment_ids or [],
        status=QueryStatus.RECEIVED,
    )
    db.add(query)
    await db.flush()
    await db.refresh(query)

    # Run the pipeline (synchronous for now — use Celery for production)
    from backend.modules.agent.pipeline import run_pipeline

    try:
        result = run_pipeline(
            query_id=str(query.id),
            project_id=req.project_id,
            question=req.question,
            user_role=user.role.value,
            attachment_ids=req.attachment_ids,
        )

        # Save results to DB
        query.status = QueryStatus.COMPLETED
        query.rewritten_question = result["rewritten_question"]
        query.sub_questions = result["sub_questions"]
        query.retrieved_chunk_ids = [c["chunk_id"] for c in result["retrieved_chunks"]]
        query.retrieval_scores = result["retrieval_scores"]
        query.completeness_score = result["completeness_score"]
        query.has_enough_data = result["has_enough_data"]
        query.missing_data_description = result["missing_data_desc"]
        query.raw_answer = result["raw_answer"]
        query.structured_answer = result["structured_answer"]
        query.audit_passed = result["audit_passed"]
        query.audit_details = result["audit_details"]
        query.confidence = result["structured_answer"].get("confidence", 0) / 100
        query.sources_used = result["sources_used"]
        query.processing_time_ms = result["total_time_ms"]
        query.completed_at = datetime.now(timezone.utc)

        if not result["has_enough_data"]:
            query.status = QueryStatus.NEEDS_DATA

        # Save pipeline steps
        for i, step in enumerate(result["steps"]):
            ps = PipelineStep(
                query_id=query.id,
                step_name=step["name"],
                step_order=i,
                status=step["status"],
                input_data={"summary": step["input_summary"]},
                output_data={"summary": step["output_summary"]},
                duration_ms=step["duration_ms"],
            )
            db.add(ps)

        await db.flush()

        return {
            "query_id": str(query.id),
            "status": query.status.value,
            "structured_answer": result["structured_answer"],
            "raw_answer": result["raw_answer"],
            "pipeline": result["steps"],
            "processing_time_ms": result["total_time_ms"],
            "sources": result["sources_used"],
            "audit": result["audit_details"],
            "completeness": result["completeness_score"],
            "errors": result["errors"],
        }

    except Exception as e:
        query.status = QueryStatus.FAILED
        query.error_message = str(e)
        await db.flush()
        raise HTTPException(500, f"Analysis failed: {str(e)}")


@app.get("/api/queries/project/{project_id}")
async def list_queries(project_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Query).where(Query.project_id == project_id).order_by(Query.created_at.desc())
    )
    queries = result.scalars().all()
    return [
        {
            "id": str(q.id),
            "question": q.original_question,
            "status": q.status.value,
            "confidence": q.confidence,
            "structured_answer": q.structured_answer,
            "sources_count": len(q.sources_used or []),
            "audit_passed": q.audit_passed,
            "processing_time_ms": q.processing_time_ms,
            "created_at": q.created_at.isoformat(),
        }
        for q in queries
    ]


@app.get("/api/queries/{query_id}")
async def get_query_detail(query_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Query).where(Query.id == query_id))
    q = result.scalar_one_or_none()
    if not q:
        raise HTTPException(404, "Query not found")

    # Get pipeline steps
    steps_result = await db.execute(
        select(PipelineStep).where(PipelineStep.query_id == query_id).order_by(PipelineStep.step_order)
    )
    steps = steps_result.scalars().all()

    return {
        "id": str(q.id),
        "question": q.original_question,
        "rewritten": q.rewritten_question,
        "sub_questions": q.sub_questions,
        "status": q.status.value,
        "structured_answer": q.structured_answer,
        "raw_answer": q.raw_answer,
        "completeness": q.completeness_score,
        "has_enough_data": q.has_enough_data,
        "missing_data": q.missing_data_description,
        "audit_passed": q.audit_passed,
        "audit_details": q.audit_details,
        "confidence": q.confidence,
        "sources": q.sources_used,
        "processing_time_ms": q.processing_time_ms,
        "pipeline_steps": [
            {
                "name": s.step_name,
                "status": s.status,
                "duration_ms": s.duration_ms,
                "input": s.input_data,
                "output": s.output_data,
            }
            for s in steps
        ],
        "created_at": q.created_at.isoformat(),
    }


# ══════════════════════════════════════════════════════
# PIPELINE VISUALIZATION ROUTE
# ══════════════════════════════════════════════════════

@app.get("/api/pipeline/status/{query_id}")
async def pipeline_status(query_id: str, db: AsyncSession = Depends(get_db)):
    """Real-time pipeline step status for the LangGraph visualization."""
    steps_result = await db.execute(
        select(PipelineStep).where(PipelineStep.query_id == query_id).order_by(PipelineStep.step_order)
    )
    steps = steps_result.scalars().all()
    return [
        {
            "name": s.step_name,
            "order": s.step_order,
            "status": s.status,
            "duration_ms": s.duration_ms,
            "output_summary": (s.output_data or {}).get("summary", ""),
        }
        for s in steps
    ]


# ══════════════════════════════════════════════════════
# STATS / DASHBOARD ROUTES
# ══════════════════════════════════════════════════════

@app.get("/api/stats/project/{project_id}")
async def project_stats(project_id: str, db: AsyncSession = Depends(get_db)):
    """Dashboard stats for a project."""
    doc_count = (await db.execute(
        select(func.count(Document.id)).where(Document.project_id == project_id)
    )).scalar() or 0

    indexed_count = (await db.execute(
        select(func.count(Document.id)).where(
            Document.project_id == project_id, Document.status == DocStatus.INDEXED
        )
    )).scalar() or 0

    chunk_count = (await db.execute(
        select(func.count(Chunk.id)).where(Chunk.project_id == project_id)
    )).scalar() or 0

    query_count = (await db.execute(
        select(func.count(Query.id)).where(Query.project_id == project_id)
    )).scalar() or 0

    # Average confidence
    avg_conf = (await db.execute(
        select(func.avg(Query.confidence)).where(
            Query.project_id == project_id, Query.confidence.isnot(None)
        )
    )).scalar()

    return {
        "documents": doc_count,
        "indexed": indexed_count,
        "chunks": chunk_count,
        "queries": query_count,
        "avg_confidence": round(float(avg_conf or 0) * 100, 1),
    }


@app.get("/health")
async def health():
    return {"status": "ok", "version": "2.0.0"}
