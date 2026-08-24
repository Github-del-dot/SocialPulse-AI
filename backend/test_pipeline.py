import io
import pymupdf as fitz
from PIL import Image, ImageDraw
from fastapi.testclient import TestClient

from main import app
from extractor import extract_document
from analyzer import analyze_content, calculate_metrics, calculate_sentiment, extract_keywords, calculate_quality_scores, generate_rule_recommendations

client = TestClient(app)


def create_sample_pdf(text: str) -> bytes:
    """Generates a real PDF file with the specified text in-memory."""
    doc = fitz.open()
    page = doc.new_page()
    rect = fitz.Rect(50, 50, 550, 750)
    page.insert_textbox(rect, text, fontsize=12, fontname="helv", color=(0, 0, 0))
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def create_sample_image() -> bytes:
    """Generates a real PNG test image in-memory."""
    img = Image.new("RGB", (600, 300), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.text((30, 50), "SocialPulse AI Test Creative Post", fill=(0, 0, 0))
    draw.text((30, 100), "Boost your engagement by 10x with this strategy! #Marketing", fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_analyzer_functions():
    test_text = (
        "Are you struggling to get engagement on LinkedIn?\n\n"
        "Here are 3 simple frameworks to 10x your social reach:\n"
        "1. Write punchy opening hooks\n"
        "2. Break paragraphs into 1-2 sentences\n"
        "3. Always add a clear call to action\n\n"
        "What strategy works best for you? Comment below! #Marketing #Growth https://socialpulse.ai"
    )

    metrics = calculate_metrics(test_text)
    assert metrics["word_count"] > 30
    assert metrics["hashtag_count"] == 2
    assert "#Marketing" in metrics["hashtags"]
    assert metrics["url_count"] == 1
    assert metrics["sentence_count"] >= 3

    sentiment = calculate_sentiment(test_text)
    assert sentiment["label"] in ["Positive", "Neutral", "Negative"]

    keywords = extract_keywords(test_text)
    assert len(keywords) > 0

    scores = calculate_quality_scores(test_text, metrics, sentiment)
    assert scores["overall_score"] > 0
    assert scores["hook_strength"] >= 50
    assert scores["cta_strength"] >= 50

    recs = generate_rule_recommendations(test_text, metrics, scores, sentiment)
    assert len(recs) >= 3

    full_analysis = analyze_content(test_text)
    assert "improved_post" in full_analysis
    assert "engaging" in full_analysis["improved_post"]
    print("[PASS] Analyzer unit tests passed!")


def test_pdf_extraction():
    sample_text = "5 Proven Lessons from building a 7-figure SaaS. Stop wasting time on low ROI tasks. Check out our guide! #SaaS #BuildInPublic"
    pdf_bytes = create_sample_pdf(sample_text)
    
    extracted = extract_document(pdf_bytes, "sample_guide.pdf", "application/pdf")
    assert extracted["extraction_method"] == "pdf_native_text"
    assert "Proven Lessons" in extracted["text"]
    assert extracted["page_count"] == 1
    print("[PASS] PDF native extraction test passed!")


def test_api_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["product"] == "SocialPulse AI"
    print("[PASS] Health API test passed!")


def test_api_analyze_pdf():
    sample_text = (
        "Why do 90% of content creators fail in their first year?\n\n"
        "Because they lack consistency and a structured distribution system.\n"
        "Here are 3 tips to fix it today:\n"
        "- Post every day at 9 AM\n"
        "- Engage with 10 accounts in your niche\n"
        "- Always ask an open-ended question at the end\n\n"
        "Let me know your biggest struggle below! #ContentStrategy #Creators"
    )
    pdf_bytes = create_sample_pdf(sample_text)
    
    files = {"file": ("test_post.pdf", pdf_bytes, "application/pdf")}
    res = client.post("/api/analyze", files=files)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["metrics"]["word_count"] > 20
    assert data["quality_scores"]["overall_score"] > 0
    assert len(data["recommendations"]) >= 3
    assert "improved_post" in data
    print("[PASS] Full API Analyze PDF test passed!")


def test_api_invalid_file():
    bad_bytes = b"hello this is not a valid pdf or image"
    files = {"file": ("malformed.txt", bad_bytes, "text/plain")}
    res = client.post("/api/analyze", files=files)
    assert res.status_code == 400
    print("[PASS] Invalid file handling test passed!")


def test_api_improve_endpoint():
    payload = {
        "text": "Check out my new article on product design. Link in bio.",
        "tone": "engaging",
        "platform": "twitter"
    }
    res = client.post("/api/improve", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "improved_text" in data
    assert len(data["improved_text"]) > 10
    print("[PASS] Custom improve endpoint test passed!")


if __name__ == "__main__":
    test_analyzer_functions()
    test_pdf_extraction()
    test_api_health()
    test_api_analyze_pdf()
    test_api_invalid_file()
    test_api_improve_endpoint()
    print("\nALL PIPELINE TESTS PASSED SUCCESSFULLY!")
