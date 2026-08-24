import os
import traceback
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from extractor import extract_document, TESSERACT_EXE
from analyzer import analyze_content, generate_fallback_improved_post
from ai_service import is_ai_available, run_gemini_enhancement, improve_post_custom

app = FastAPI(
    title="SocialPulse AI API",
    description="Backend API for Social Media Content Analyzer with OCR and AI Recommendations",
    version="1.0.0"
)

# Enable CORS for frontend development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024  # 15 MB
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}


class ImproveRequest(BaseModel):
    text: str
    tone: Optional[str] = "engaging"
    platform: Optional[str] = "general"


class AnalyzeTextRequest(BaseModel):
    text: str
    filename: Optional[str] = "Pasted Post Draft"
    method: Optional[str] = "Direct Input"


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "product": "SocialPulse AI",
        "ai_available": is_ai_available(),
        "tesseract_available": TESSERACT_EXE is not None,
        "tesseract_path": TESSERACT_EXE if TESSERACT_EXE else None
    }


def build_analysis_response(
    extracted_text: str,
    filename: str,
    file_size: int,
    extraction_method: str = "pdf_native_text",
    page_count: int = 1,
    is_scanned: bool = False,
    stages: Optional[List[str]] = None
) -> Dict[str, Any]:
    if not extracted_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No readable text found in document. Please ensure the file contains legible text."
        )

    # 1. Text & Metrics Analysis
    analysis_res = analyze_content(extracted_text)

    if not stages:
        stages = ["Uploading", "Reading document"]
        if is_scanned:
            stages.append("Running OCR")
        else:
            stages.append("Extracting text")
        stages.extend(["Analyzing content", "Preparing recommendations"])

    ai_enhanced = False
    executive_summary = None

    # 2. AI Enhancement if available
    if is_ai_available():
        try:
            ai_data = run_gemini_enhancement(
                extracted_text,
                analysis_res["metrics"],
                analysis_res["quality_scores"]
            )
            if ai_data:
                ai_enhanced = True
                executive_summary = ai_data.get("executive_summary")
                
                # Merge AI recommendations if valid
                ai_recs = ai_data.get("recommendations")
                if isinstance(ai_recs, list) and len(ai_recs) > 0:
                    analysis_res["recommendations"] = ai_recs

                # Merge AI improved versions if valid
                ai_improved = ai_data.get("improved_versions")
                if isinstance(ai_improved, dict):
                    analysis_res["improved_post"].update({
                        "engaging": ai_improved.get("engaging", analysis_res["improved_post"]["engaging"]),
                        "professional": ai_improved.get("professional", analysis_res["improved_post"]["professional"]),
                        "punchy": ai_improved.get("punchy", analysis_res["improved_post"]["punchy"]),
                        "suggested_hashtags": ai_improved.get("suggested_hashtags", []),
                        "best_posting_times": ai_improved.get("best_posting_times", "")
                    })
        except Exception as e:
            print(f"[AI Enhancement Fallback] {e}")

    return {
        "success": True,
        "filename": filename,
        "file_size": file_size,
        "extraction": {
            "method": extraction_method,
            "page_count": page_count,
            "is_scanned": is_scanned,
            "extracted_text": extracted_text
        },
        "stages": stages,
        "metrics": analysis_res["metrics"],
        "sentiment": analysis_res["sentiment"],
        "keywords": analysis_res["keywords"],
        "quality_scores": analysis_res["quality_scores"],
        "recommendations": analysis_res["recommendations"],
        "improved_post": analysis_res["improved_post"],
        "ai_enhanced": ai_enhanced,
        "executive_summary": executive_summary
    }


@app.post("/api/analyze-text")
def analyze_raw_text(payload: AnalyzeTextRequest):
    if not payload.text or not payload.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Content cannot be empty. Please provide text to analyze."
        )

    return build_analysis_response(
        extracted_text=payload.text.strip(),
        filename=payload.filename or "Direct Input",
        file_size=len(payload.text.encode("utf-8")),
        extraction_method=payload.method or "text_input",
        page_count=1,
        is_scanned=False,
        stages=["Reading content", "Computing metrics", "Analyzing sentiment", "Generating recommendations"]
    )


@app.post("/api/analyze")
async def analyze_file(file: UploadFile = File(...)):
    filename = file.filename or "unknown_file"
    ext = os.path.splitext(filename)[1].lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Allowed formats: PDF, PNG, JPG, JPEG, WEBP."
        )

    try:
        content = await file.read()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to read the uploaded file."
        )

    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds 15 MB limit. Please upload a smaller file."
        )

    # 1. Extraction / OCR
    try:
        extraction_res = extract_document(content, filename, file.content_type or "")
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception:
        print(f"[Extraction Error] {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing the document or running OCR."
        )

    extracted_text = extraction_res.get("text", "").strip()

    if not extracted_text:
        is_scanned = extraction_res.get("is_scanned", False)
        ocr_hint = " (OCR was attempted but no legible text was recognized)" if is_scanned else ""
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"No readable text found in document{ocr_hint}. Please ensure the file contains legible text."
        )

    return build_analysis_response(
        extracted_text=extracted_text,
        filename=filename,
        file_size=len(content),
        extraction_method=extraction_res.get("extraction_method", "text"),
        page_count=extraction_res.get("page_count", 1),
        is_scanned=extraction_res.get("is_scanned", False)
    )


@app.post("/api/improve")
def custom_improve(payload: ImproveRequest):
    if not payload.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Content cannot be empty."
        )

    ai_result = None
    if is_ai_available():
        ai_result = improve_post_custom(payload.text, tone=payload.tone or "engaging", platform=payload.platform or "general")

    if ai_result:
        return {
            "improved_text": ai_result,
            "ai_enhanced": True
        }

    # Fallback to local structured generator
    analysis = analyze_content(payload.text)
    improved_map = analysis["improved_post"]
    tone_key = (payload.tone or "engaging").lower()
    fallback_text = improved_map.get(tone_key, improved_map.get("engaging", payload.text))

    return {
        "improved_text": fallback_text,
        "ai_enhanced": False
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
