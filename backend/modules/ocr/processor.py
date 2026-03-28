"""
OCR Processor — Extracts text from PDF, DOCX, images, Excel, CSV.
Uses PyMuPDF for PDFs, Tesseract for scanned/image docs, python-docx for Word.
"""
import fitz  # PyMuPDF
import os
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

# Supported extensions
PDF_EXTS = {".pdf"}
IMG_EXTS = {".png", ".jpg", ".jpeg", ".tiff", ".tif", ".bmp", ".webp"}
DOC_EXTS = {".docx"}
SHEET_EXTS = {".xlsx", ".xls", ".csv", ".tsv"}


def extract_text(filepath: str) -> dict:
    """
    Master extractor. Routes to the right method based on file type.
    Returns: {full_text, pages: [{page_num, text, method}], page_count}
    """
    ext = Path(filepath).suffix.lower()

    if ext in PDF_EXTS:
        return _extract_pdf(filepath)
    elif ext in IMG_EXTS:
        return _extract_image(filepath)
    elif ext in DOC_EXTS:
        return _extract_docx(filepath)
    elif ext in SHEET_EXTS:
        return _extract_tabular(filepath, ext)
    else:
        return _extract_plaintext(filepath)


def _extract_pdf(filepath: str) -> dict:
    """Extract from PDF. Auto-detects scanned pages and uses OCR."""
    doc = fitz.open(filepath)
    pages = []

    for i in range(len(doc)):
        page = doc[i]
        text = page.get_text("text").strip()
        method = "text_layer"

        # If less than 50 chars, page is likely scanned — run OCR
        if len(text) < 50:
            try:
                pix = page.get_pixmap(matrix=fitz.Matrix(300/72, 300/72))
                png_bytes = pix.tobytes("png")

                # Try pytesseract first (most reliable)
                try:
                    import pytesseract
                    from PIL import Image
                    import io
                    img = Image.open(io.BytesIO(png_bytes))
                    text = pytesseract.image_to_string(img).strip()
                    method = "tesseract"
                except ImportError:
                    # pytesseract not installed — try fitz built-in OCR
                    try:
                        tp = page.get_textpage_ocr()
                        text = page.get_text("text", textpage=tp).strip()
                        method = "fitz_ocr"
                    except Exception:
                        text = "[OCR unavailable — install tesseract]"
                        method = "failed"
            except Exception as e:
                logger.warning(f"OCR failed for page {i+1}: {e}")
                text = f"[OCR FAILED: {str(e)}]"
                method = "failed"

        pages.append({"page_num": i + 1, "text": text, "method": method})

    doc.close()
    full_text = "\n\n".join(p["text"] for p in pages)
    return {"full_text": full_text, "pages": pages, "page_count": len(pages)}


def _extract_image(filepath: str) -> dict:
    """Extract text from an image file using OCR."""
    try:
        import pytesseract
        from PIL import Image
        img = Image.open(filepath)
        # Convert to RGB if necessary (RGBA, palette, etc.)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        text = pytesseract.image_to_string(img).strip()
        return {
            "full_text": text,
            "pages": [{"page_num": 1, "text": text, "method": "tesseract"}],
            "page_count": 1,
        }
    except ImportError:
        # If pytesseract not installed, try fitz
        doc = fitz.open(filepath)
        page = doc[0]
        try:
            tp = page.get_textpage_ocr(flags=fitz.TEXT_PRESERVE_WHITESPACE)
            text = page.get_text("text", textpage=tp).strip()
        except Exception:
            text = "[Image OCR not available — install pytesseract]"
        doc.close()
        return {
            "full_text": text,
            "pages": [{"page_num": 1, "text": text, "method": "fitz_ocr"}],
            "page_count": 1,
        }


def _extract_docx(filepath: str) -> dict:
    """Extract text from Word documents."""
    from docx import Document
    doc = Document(filepath)
    paragraphs = []
    for p in doc.paragraphs:
        if p.text.strip():
            paragraphs.append(p.text.strip())

    # Also extract tables
    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                paragraphs.append(" | ".join(cells))

    full_text = "\n".join(paragraphs)
    return {
        "full_text": full_text,
        "pages": [{"page_num": 1, "text": full_text, "method": "python-docx"}],
        "page_count": 1,
    }


def _extract_tabular(filepath: str, ext: str) -> dict:
    """Extract text from spreadsheets and CSVs."""
    import pandas as pd

    try:
        if ext == ".csv":
            df = pd.read_csv(filepath, nrows=2000)
        elif ext == ".tsv":
            df = pd.read_csv(filepath, sep="\t", nrows=2000)
        else:
            df = pd.read_excel(filepath, nrows=2000)

        # Convert to readable text
        text = f"Columns: {', '.join(df.columns)}\n"
        text += f"Rows: {len(df)}\n\n"
        text += df.to_string(index=False, max_rows=200)

        return {
            "full_text": text,
            "pages": [{"page_num": 1, "text": text, "method": "pandas"}],
            "page_count": 1,
        }
    except Exception as e:
        return {
            "full_text": f"[Failed to read: {e}]",
            "pages": [{"page_num": 1, "text": f"[Error: {e}]", "method": "failed"}],
            "page_count": 1,
        }


def _extract_plaintext(filepath: str) -> dict:
    """Fallback for text files."""
    try:
        with open(filepath, "r", encoding="utf-8", errors="replace") as f:
            text = f.read()
        return {
            "full_text": text,
            "pages": [{"page_num": 1, "text": text, "method": "plaintext"}],
            "page_count": 1,
        }
    except Exception as e:
        return {
            "full_text": f"[Read error: {e}]",
            "pages": [],
            "page_count": 0,
        }
