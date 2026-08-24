import os
import json
from typing import Dict, Any, Optional
from dotenv import load_dotenv

# Load env variables from root or backend directory
load_dotenv(override=True)
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"), override=True)


def get_genai_client():
    """Dynamically initializes and returns the Gemini client if API key is present."""
    # Re-check env in case user created or updated .env
    load_dotenv(override=True)
    load_dotenv(os.path.join(os.path.dirname(__file__), ".env"), override=True)
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")

    if not api_key:
        return None

    try:
        from google import genai
        return genai.Client(api_key=api_key)
    except Exception as e:
        print(f"[AI Service Warning] Could not initialize Gemini client: {e}")
        return None


def is_ai_available() -> bool:
    client = get_genai_client()
    return client is not None


def run_gemini_vision_ocr(image_bytes: bytes, mime_type: str = "image/png") -> Optional[str]:
    """Uses Gemini multimodal model for high-accuracy OCR on images or scanned pages."""
    client = get_genai_client()
    if not client:
        return None
    try:
        from google.genai import types
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type=mime_type
                ),
                "Extract all legible text from this social media image or document screenshot accurately. Preserve exact line breaks, headings, and bullet points. Output ONLY the raw extracted text without introductory or concluding conversational text."
            ]
        )
        if response and response.text:
            return response.text.strip()
    except Exception as e:
        print(f"[AI OCR Error] Gemini Vision OCR failed: {e}")
    return None


def run_gemini_enhancement(text: str, current_metrics: Dict[str, Any], current_scores: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Uses Gemini to generate advanced content analysis, platform-specific rewrites, and prioritized recommendations."""
    client = get_genai_client()
    if not client:
        return None

    prompt = f"""
You are SocialPulse AI, an expert social media strategist and viral copywriting consultant.
Analyze the following post content:

\"\"\"
{text}
\"\"\"

Current Metrics:
- Words: {current_metrics.get('word_count', 0)}
- Characters: {current_metrics.get('char_count', 0)}
- Est. Readability Score: {current_scores.get('readability', 0)}/100

Generate a structured JSON response with the following keys ONLY:
1. "executive_summary": A 1-2 sentence executive assessment of the post.
2. "recommendations": An array of 3-5 objects, each with:
   - "priority": "High" | "Medium" | "Low"
   - "category": "Hook Optimization" | "Call to Action" | "Readability" | "Engagement" | "Formatting"
   - "title": Concise actionable title
   - "explanation": Concrete advice on what to change and why.
3. "improved_versions": An object containing:
   - "engaging": A high-converting social post version with strong hook, clean line breaks, emojis, and clear CTA.
   - "professional": A LinkedIn-tailored version focused on leadership, authority, and discussion prompts.
   - "punchy": A concise X/Twitter style version (under 280 chars if possible).
   - "suggested_hashtags": Array of 4-6 high-relevance hashtags (with # prefix).
   - "best_posting_times": 1-line suggestion for best time to post this topic.

Ensure output is valid JSON. Do not include markdown code block ticks (```json). Output pure JSON.
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        if not response or not response.text:
            return None

        cleaned_text = response.text.strip()
        if cleaned_text.startswith("```json"):
            cleaned_text = cleaned_text[7:]
        if cleaned_text.startswith("```"):
            cleaned_text = cleaned_text[3:]
        if cleaned_text.endswith("```"):
            cleaned_text = cleaned_text[:-3]

        parsed = json.loads(cleaned_text.strip())
        return parsed
    except Exception as e:
        print(f"[AI Enhancement Error] Gemini analysis failed: {e}")
        return None


def improve_post_custom(text: str, tone: str = "engaging", platform: str = "general") -> Optional[str]:
    """Generates an on-demand custom rewrite based on specific tone or platform."""
    client = get_genai_client()
    if not client:
        return None

    prompt = f"""
Rewrite the following social media post with:
- Tone: {tone}
- Target Platform: {platform}

Original Post:
\"\"\"
{text}
\"\"\"

Requirements:
- Preserve core message and key insights.
- Craft a magnetic opening hook.
- Format with clean spacing and scannability.
- Include a high-converting call to action.
- Add 3-5 relevant hashtags at the bottom.

Return ONLY the rewritten post text.
"""
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        if response and response.text:
            return response.text.strip()
    except Exception as e:
        print(f"[AI Custom Rewrite Error] {e}")
    return None
