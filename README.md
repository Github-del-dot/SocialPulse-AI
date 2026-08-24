# SocialPulse AI — Social Media Content Analyzer

> **Turn your content into stronger social posts.**  
> An intelligent, production-grade social media content analyzer that extracts text from documents and image creatives, evaluates engagement metrics and sentiment, and delivers actionable, prioritized recommendations and AI-powered post improvements.

---

## 🌟 Key Features

* **Multi-Format Ingestion:** Seamless drag-and-drop & file picker support for **PDF**, **PNG**, **JPG/JPEG**, and **WEBP** documents up to 15 MB.
* **1-Click Interactive Demos:** Instant 1-click sample loaders for *Viral Hook Frameworks*, *Product Launch Copy*, and *X / Twitter Threads*.
* **Interactive Post Draft Editor:** Direct paste/write mode with live character/word counters and platform limit guides (X: 280, LinkedIn: 3,000, IG: 2,200).
* **Smart PDF Extraction:** Native paragraph- and formatting-preserving text extraction via PyMuPDF.
* **Two-Tier Resilient OCR:** 
  * **Backend OCR:** Tesseract + Gemini Multimodal Vision API.
  * **Zero-Config Browser OCR:** Built-in client-side WebAssembly OCR via Tesseract.js guarantees 100% image text extraction on any machine without external dependencies.
* **Comprehensive Social Metrics:**
  * Word Count, Character Count (with & without spaces), Sentence Count, Paragraph Count
  * Estimated Reading Time (200 WPM model)
  * Hashtags (`#tag`), Mentions (`@user`), and URLs / External Links detection
  * Character Density / Average Word Length
* **Intelligent Quality Scoring (0–100):**
  * **Overall Content Score:** Composite quality and viral potential
  * **Engagement Potential:** Scannability, question prompts, emojis, and optimal length
  * **Hook Strength:** Analyzes opening line punchiness, curiosity gaps, numbers, and questions
  * **Readability Index:** Flesch Reading Ease adapted for mobile social feeds with grade level mapping
  * **CTA Strength:** Detects explicit conversion prompts (comment, save, link in bio, subscribe)
* **Sentiment & Tone Analysis:**
  * Categorization: `Positive`, `Neutral`, or `Negative`
  * Visual sentiment distribution bar (Positive %, Neutral %, Negative %)
  * Key detected tone trigger words
* **Keyword & Topic Extraction:** Identifies recurring high-impact thematic keywords with frequency badges.
* **Prioritized Recommendations:** Concrete, actionable advice categorized with `High`, `Medium`, or `Low` priority badges.
* **"Improve My Post" Studio:**
  * Generates high-converting post rewrites across 3 formats: **High Engagement**, **Professional / LinkedIn**, and **Punchy / Short-form (X)**.
  * One-click **Copy to Clipboard** with visual toast feedback.
  * Tone re-generator (Inspiring, Educational, Urgent, Conversational).
* **100% Offline / Local Fallback:** Works completely offline with rule-based heuristics if no AI API key is configured.
* **Production-Grade UX:** Clean, modern SaaS aesthetic built with Tailwind CSS, animated real-time stage tracker, responsive layout, and robust inline error handling.
* **One-Click JSON Export:** Export complete intelligence reports for documentation or downstream workflows.

---

## 🏗️ Architecture & Tech Stack

```
SocialPulse AI
├── frontend/                     # React + Vite + TypeScript + Tailwind CSS + Tesseract.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx        # Brand navigation & engine health status
│   │   │   ├── FileUpload.tsx    # Interactive drag-drop, 1-click demos & draft editor
│   │   │   ├── ProcessingProgress.tsx # Animated stage indicator
│   │   │   ├── ScoreGauge.tsx    # Circular SVG score gauges
│   │   │   ├── MetricsGrid.tsx   # Social metric cards
│   │   │   ├── SentimentCard.tsx # Sentiment & tone breakdown
│   │   │   ├── KeywordsCard.tsx  # Topic tag cloud
│   │   │   ├── ExtractedTextViewer.tsx # Raw content viewer with copy
│   │   │   ├── RecommendationsList.tsx # Actionable improvements
│   │   │   ├── PostImprover.tsx  # Multi-platform post rewrite studio
│   │   │   └── ErrorAlert.tsx    # User-friendly inline error handler
│   │   ├── api.ts                # API client with automatic client OCR fallback
│   │   ├── types.ts              # TypeScript data contracts
│   │   ├── App.tsx               # State machine & dashboard layout
│   │   └── main.tsx              # React entrypoint
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                      # Python FastAPI Backend
│   ├── main.py                   # REST endpoints, CORS, file validation
│   ├── extractor.py              # PDF parsing & OCR pipeline
│   ├── analyzer.py               # Social metrics, scoring, sentiment, rule engine
│   ├── ai_service.py             # Gemini 2.5 Flash integration & offline fallbacks
│   ├── test_pipeline.py          # Automated verification test suite
│   ├── requirements.txt          # Python dependencies
│   └── .env.example              # Environment variables template
│
└── sample_data/                  # Ready-to-test sample PDF and image files
```

---

## 🚀 Quickstart Guide

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment (optional)
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python -m uvicorn main:app --reload --port 8000
```
Backend API will be live at: `http://127.0.0.1:8000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
Frontend will be accessible at: `http://localhost:5173`

---

## 🧪 Verification & Testing

```bash
# Run automated backend test suite
cd backend
python test_pipeline.py

# Verify frontend compilation
cd ../frontend
npm run build
```
