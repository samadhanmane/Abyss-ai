# ─── AI DD Backend — Cloud-Ready Dockerfile ───────────────────
# Deploys to HuggingFace Spaces, Railway, Render, etc.
# Includes: Python 3.10, Tesseract OCR, Poppler, system libs
# ───────────────────────────────────────────────────────────────

FROM python:3.10-slim

# System deps: Tesseract OCR, Poppler (PDF rendering), image libs
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-eng \
    poppler-utils \
    libgl1-mesa-glm \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender1 \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Working directory
WORKDIR /app

# Copy requirements first (Docker cache layer)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ backend/
COPY .env.example .env.example

# Create uploads directory (temp cache for OCR processing)
RUN mkdir -p uploads

# Expose port (HF Spaces expects 7860, but configurable)
ENV PORT=7860
EXPOSE ${PORT}

# Health check
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD curl -f http://localhost:${PORT}/health || exit 1

# Run with uvicorn
CMD uvicorn backend.main:app \
    --host 0.0.0.0 \
    --port ${PORT} \
    --workers 1 \
    --timeout-keep-alive 120
