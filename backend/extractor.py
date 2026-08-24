import io
import os
import shutil
from typing import Dict, Any, List, Optional
from PIL import Image
import pymupdf as fitz
import pytesseract
from ai_service import run_gemini_vision_ocr, is_ai_available

# Try initializing RapidOCR (pure ONNX CPU OCR with zero external C++ binary dependency)
rapid_ocr_engine = None
try:
    from rapidocr_onnxruntime import RapidOCR
    rapid_ocr_engine = RapidOCR()
except Exception as e:
    print(f"[OCR Init] RapidOCR not available: {e}")
    rapid_ocr_engine = None

# Optional auto-discovery of Tesseract executable on Windows & Linux/Mac
def find_tesseract_path() -> Optional[str]:
    env_path = os.environ.get("TESSERACT_CMD")
    if env_path and os.path.exists(env_path):
        return env_path
    
    which_path = shutil.which("tesseract")
    if which_path:
        return which_path

    common_win_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
        os.path.expanduser(r"~\AppData\Local\Programs\Tesseract-OCR\tesseract.exe"),
    ]
    for p in common_win_paths:
        if os.path.exists(p):
            return p
    return None

TESSERACT_EXE = find_tesseract_path()
if TESSERACT_EXE:
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_EXE


def perform_ocr(image_bytes: bytes, pil_img: Optional[Image.Image] = None, mime_type: str = "image/png") -> str:
    """
    Multi-tier resilient OCR pipeline:
    1. RapidOCR (ONNX pure CPU engine)
    2. Local Tesseract OCR (if executable found)
    3. Gemini Multimodal Vision API (if GEMINI_API_KEY configured)
    """
    # 1. RapidOCR Engine
    if rapid_ocr_engine is not None:
        try:
            result, _ = rapid_ocr_engine(image_bytes)
            if result:
                lines = [item[1] for item in result if item and len(item) > 1 and item[1]]
                extracted = "\n".join(lines).strip()
                if extracted:
                    return extracted
        except Exception as e:
            print(f"[OCR Warning] RapidOCR error: {e}")

    # 2. Local Tesseract OCR
    if TESSERACT_EXE:
        try:
            if not pil_img:
                pil_img = Image.open(io.BytesIO(image_bytes))
            if pil_img.mode != "RGB":
                pil_img = pil_img.convert("RGB")
            text = pytesseract.image_to_string(pil_img, lang="eng").strip()
            if text:
                return text
        except Exception as e:
            print(f"[OCR Warning] Tesseract error: {e}")

    # 3. Gemini Multimodal Cloud Vision OCR
    if is_ai_available():
        ai_text = run_gemini_vision_ocr(image_bytes, mime_type=mime_type)
        if ai_text:
            return ai_text

    return ""


def extract_text_from_pdf(pdf_bytes: bytes) -> Dict[str, Any]:
    """
    Extracts text from PDF bytes.
    Preserves formatting/paragraphs.
    Detects scanned PDF and falls back to OCR.
    """
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_count = len(doc)
    extracted_pages: List[str] = []
    is_scanned = False
    stages_log: List[str] = ["Reading document", "Extracting text"]

    # First pass: Extract digital text while preserving paragraph structure
    for page_idx in range(page_count):
        page = doc[page_idx]
        text = page.get_text("text")
        extracted_pages.append(text.strip())

    combined_text = "\n\n".join([p for p in extracted_pages if p])

    # Check if scanned (minimal or no digital text found)
    if len(combined_text.strip()) < 25:
        is_scanned = True
        stages_log.append("Running OCR on scanned pages")
        ocr_pages: List[str] = []

        for page_idx in range(page_count):
            page = doc[page_idx]
            pix = page.get_pixmap(matrix=fitz.Matrix(2.0, 2.0))
            img_bytes = pix.tobytes("png")
            page_ocr_text = perform_ocr(img_bytes, mime_type="image/png")
            if page_ocr_text:
                ocr_pages.append(page_ocr_text)

        if ocr_pages:
            combined_text = "\n\n".join(ocr_pages)

    doc.close()

    return {
        "text": combined_text.strip(),
        "page_count": page_count,
        "is_scanned": is_scanned,
        "extraction_method": "pdf_ocr" if is_scanned else "pdf_native_text",
        "stages": stages_log
    }


def extract_text_from_image(image_bytes: bytes, mime_type: str = "image/png") -> Dict[str, Any]:
    """
    Extracts text from image bytes using OCR.
    """
    stages_log = ["Reading document", "Running OCR"]
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        extracted_text = perform_ocr(image_bytes, pil_img=pil_img, mime_type=mime_type)
        
        return {
            "text": extracted_text.strip(),
            "page_count": 1,
            "is_scanned": True,
            "extraction_method": "image_ocr",
            "stages": stages_log
        }
    except Exception as e:
        return {
            "text": "",
            "page_count": 1,
            "is_scanned": True,
            "extraction_method": "image_ocr",
            "error": str(e),
            "stages": stages_log
        }


def extract_document(file_bytes: bytes, filename: str, content_type: str = "") -> Dict[str, Any]:
    lower_name = filename.lower()
    
    if lower_name.endswith(".pdf") or "pdf" in content_type.lower():
        result = extract_text_from_pdf(file_bytes)
    elif lower_name.endswith((".png", ".jpg", ".jpeg", ".webp")) or any(t in content_type.lower() for t in ["image/png", "image/jpeg", "image/webp"]):
        mime = content_type if content_type else ("image/jpeg" if lower_name.endswith((".jpg", ".jpeg")) else "image/png")
        result = extract_text_from_image(file_bytes, mime_type=mime)
    else:
        raise ValueError(f"Unsupported file format '{filename}'. Supported formats: PDF, PNG, JPG, JPEG, WEBP.")

    result["filename"] = filename
    result["file_size_bytes"] = len(file_bytes)
    return result
