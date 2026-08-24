import re
import math
from typing import Dict, List, Any, Optional

STOP_WORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
    "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
    "below", "between", "both", "but", "by", "can't", "cannot", "could", "couldn't",
    "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during",
    "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
    "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here",
    "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i",
    "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's",
    "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself",
    "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought",
    "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she",
    "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such", "than",
    "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
    "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this",
    "those", "through", "to", "too", "under", "until", "up", "very", "was", "wasn't",
    "we", "we'd", "we'll", "we're", "we've", "were", "weren't", "what", "what's",
    "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom",
    "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll",
    "you're", "you've", "your", "yours", "yourself", "yourselves", "also", "just",
    "like", "get", "will", "one", "even", "much", "many", "make", "know"
}

POSITIVE_WORDS = {
    "great", "amazing", "excellent", "awesome", "good", "best", "love", "loved", "loving",
    "powerful", "exceptional", "fantastic", "breakthrough", "success", "successful",
    "winning", "growth", "grow", "elevate", "thrilled", "exciting", "excited", "happy",
    "innovative", "innovation", "transform", "transformation", "valuable", "value",
    "super", "superb", "brilliant", "effective", "efficient", "master", "mastery",
    "prosper", "profitable", "inspire", "inspiring", "remarkable", "unlocked", "unlock",
    "benefit", "advantage", "stellar", "flawless", "proven", "solution", "triumph", "gain",
    "achieve", "achievement", "impressive", "outstanding", "top", "leader", "leadership"
}

NEGATIVE_WORDS = {
    "bad", "terrible", "horrible", "awful", "worst", "fail", "failed", "failure", "failing",
    "poor", "poorly", "hate", "hated", "hating", "disaster", "disastrous", "loss", "lose",
    "losing", "pain", "painful", "problem", "broken", "mistake", "error", "flaw", "flawed",
    "useless", "waste", "wasted", "struggle", "struggling", "decline", "declining", "drop",
    "frustrating", "frustrated", "annoying", "annoyed", "regret", "harm", "harmful", "crisis",
    "risk", "risky", "boring", "bored", "stagnant", "stagnation", "dead", "ugly", "fear"
}

CTA_PATTERNS = [
    r"\b(click|check|visit|tap)\s+(the\s+)?(link|bio|website|below|here)\b",
    r"\b(comment|drop|tell)\s+(below|us|me|your|thoughts)\b",
    r"\b(share|repost|retweet)\s+(this|with|if)\b",
    r"\b(save|bookmark)\s+(this|for\s+later)\b",
    r"\b(follow|subscribe|join)\s+(for\s+more|us|me|today|now)\b",
    r"\b(sign\s+up|register|download|grab|get|claim)\s+(now|today|your|free)?\b",
    r"\b(dm|message)\s+(me|us)\b",
    r"\b(let\s+me\s+know|what\s+do\s+you\s+think|agree\?|thoughts\?)\b",
    r"\b(read\s+more|find\s+out|learn\s+more)\b"
]

HOOK_PATTERNS = [
    r"^\s*(how\s+to|why\s+most|the\s+secret\s+to|stop\s+doing|never\s+do|3\s+reasons|5\s+tips|10\s+ways|\d+\s+lessons|\d+\s+mistakes|here\s+is\s+why|here's\s+how|unpopular\s+opinion)",
    r"^\s*(\"|\'|\?|most\s+people\s+don't\s+know|i\s+spent\s+\d+|after\s+\d+\s+years)",
    r"^\s*(want\s+to|are\s+you|did\s+you\s+know|what\s+if|imagine\s+if)"
]


def count_syllables(word: str) -> int:
    word = word.lower().strip(".:;?!")
    if not word:
        return 0
    if len(word) <= 3:
        return 1
    word = re.sub(r'(?:[^laeiouy]|ed|es|e)$', '', word)
    word = re.sub(r'^y', '', word)
    syllables = len(re.findall(r'[aeiouy]{1,2}', word))
    return max(1, syllables)


def calculate_metrics(text: str) -> Dict[str, Any]:
    trimmed = text.strip()
    if not trimmed:
        return {
            "word_count": 0,
            "char_count": 0,
            "char_count_no_spaces": 0,
            "sentence_count": 0,
            "paragraph_count": 0,
            "reading_time_seconds": 0,
            "hashtags": [],
            "hashtag_count": 0,
            "mentions": [],
            "mention_count": 0,
            "urls": [],
            "url_count": 0,
            "avg_word_length": 0.0,
        }

    words = re.findall(r'\b\w+\b', trimmed)
    word_count = len(words)
    char_count = len(trimmed)
    char_count_no_spaces = len(re.sub(r'\s+', '', trimmed))

    # Sentence count
    raw_sentences = [s.strip() for s in re.split(r'[.!?]+', trimmed) if s.strip()]
    sentence_count = max(1, len(raw_sentences)) if word_count > 0 else 0

    # Paragraph count
    paragraphs = [p.strip() for p in trimmed.split("\n\n") if p.strip()]
    paragraph_count = max(1, len(paragraphs)) if word_count > 0 else 0

    # Reading time (avg 200 wpm)
    reading_time_seconds = max(1, math.ceil((word_count / 200.0) * 60)) if word_count > 0 else 0

    # Social entities
    hashtags = list(set(re.findall(r'#\w+', trimmed)))
    mentions = list(set(re.findall(r'@\w+', trimmed)))
    urls = list(set(re.findall(r'https?://[^\s]+|www\.[^\s]+', trimmed)))

    avg_word_length = round(sum(len(w) for w in words) / word_count, 1) if word_count > 0 else 0.0

    return {
        "word_count": word_count,
        "char_count": char_count,
        "char_count_no_spaces": char_count_no_spaces,
        "sentence_count": sentence_count,
        "paragraph_count": paragraph_count,
        "reading_time_seconds": reading_time_seconds,
        "hashtags": hashtags,
        "hashtag_count": len(hashtags),
        "mentions": mentions,
        "mention_count": len(mentions),
        "urls": urls,
        "url_count": len(urls),
        "avg_word_length": avg_word_length,
    }


def calculate_sentiment(text: str) -> Dict[str, Any]:
    words = [w.lower() for w in re.findall(r'\b\w+\b', text)]
    if not words:
        return {
            "label": "Neutral",
            "score": 0.0,
            "positive_score": 0,
            "neutral_score": 100,
            "negative_score": 0,
            "key_sentiment_words": []
        }

    pos_found = [w for w in words if w in POSITIVE_WORDS]
    neg_found = [w for w in words if w in NEGATIVE_WORDS]

    pos_count = len(pos_found)
    neg_count = len(neg_found)
    total_sentiment_words = pos_count + neg_count

    if total_sentiment_words == 0:
        return {
            "label": "Neutral",
            "score": 0.0,
            "positive_score": 20,
            "neutral_score": 60,
            "negative_score": 20,
            "key_sentiment_words": []
        }

    net_score = (pos_count - neg_count) / max(1, (pos_count + neg_count))
    
    if net_score > 0.2:
        label = "Positive"
    elif net_score < -0.2:
        label = "Negative"
    else:
        label = "Neutral"

    pos_pct = round((pos_count / len(words)) * 100 * 5)
    neg_pct = round((neg_count / len(words)) * 100 * 5)
    pos_pct = min(90, max(5, pos_pct)) if pos_count > 0 else 10
    neg_pct = min(90, max(5, neg_pct)) if neg_count > 0 else 10
    neutral_pct = max(10, 100 - (pos_pct + neg_pct))

    key_words = list(set(pos_found[:4] + neg_found[:4]))

    return {
        "label": label,
        "score": round(net_score, 2),
        "positive_score": pos_pct,
        "neutral_score": neutral_pct,
        "negative_score": neg_pct,
        "key_sentiment_words": key_words
    }


def extract_keywords(text: str, max_keywords: int = 8) -> List[Dict[str, Any]]:
    words = re.findall(r'\b[a-zA-Z]{3,}\b', text.lower())
    freq: Dict[str, int] = {}
    for w in words:
        if w not in STOP_WORDS:
            freq[w] = freq.get(w, 0) + 1

    sorted_words = sorted(freq.items(), key=lambda x: x[1], reverse=True)[:max_keywords]
    total_freq = sum(count for _, count in sorted_words) or 1

    keywords = [
        {
            "word": word,
            "count": count,
            "relevance": round(min(1.0, (count / total_freq) * 2.5), 2)
        }
        for word, count in sorted_words
    ]
    return keywords


def calculate_quality_scores(text: str, metrics: Dict[str, Any], sentiment: Dict[str, Any]) -> Dict[str, Any]:
    if not text.strip() or metrics["word_count"] == 0:
        return {
            "overall_score": 0,
            "engagement_potential": 0,
            "hook_strength": 0,
            "readability": 0,
            "cta_strength": 0,
            "readability_grade": "N/A"
        }

    word_count = metrics["word_count"]
    sentence_count = metrics["sentence_count"]
    first_line = text.strip().split("\n")[0].lower()

    # 1. Readability (Flesch Reading Ease adapted for social)
    words = re.findall(r'\b\w+\b', text)
    total_syllables = sum(count_syllables(w) for w in words)
    asl = word_count / max(1, sentence_count)  # average sentence length
    asw = total_syllables / max(1, word_count)  # average syllables per word

    # Standard Flesch formula: 206.835 - (1.015 * ASL) - (84.6 * ASW)
    flesch = 206.835 - (1.015 * asl) - (84.6 * asw)
    readability_score = int(max(10, min(100, flesch)))

    if readability_score >= 80:
        readability_grade = "Easy (6th Grade)"
    elif readability_score >= 60:
        readability_grade = "Standard (8th-9th Grade)"
    elif readability_score >= 40:
        readability_grade = "Moderate (High School)"
    else:
        readability_grade = "Advanced (College)"

    # 2. Hook Strength
    hook_score = 40
    for pat in HOOK_PATTERNS:
        if re.search(pat, first_line):
            hook_score += 35
            break
    if "?" in first_line:
        hook_score += 15
    if any(c.isdigit() for c in first_line):
        hook_score += 10
    if len(first_line.split()) <= 12 and len(first_line.split()) >= 3:
        hook_score += 10  # Punchy opening length
    hook_score = min(100, max(15, hook_score))

    # 3. CTA Strength
    cta_score = 25
    found_cta = False
    lower_text = text.lower()
    for pat in CTA_PATTERNS:
        if re.search(pat, lower_text):
            cta_score += 35
            found_cta = True
            break
    if "?" in text and found_cta:
        cta_score += 15
    if metrics["url_count"] > 0 or metrics["mention_count"] > 0:
        cta_score += 15
    if any(action in lower_text for action in ["save", "share", "comment", "click", "dm", "follow"]):
        cta_score += 15
    cta_score = min(100, max(10, cta_score))

    # 4. Engagement Potential
    eng_score = 45
    if 20 <= word_count <= 280:
        eng_score += 15  # Optimal post length
    elif 280 < word_count <= 600:
        eng_score += 10
    if 1 <= metrics["hashtag_count"] <= 5:
        eng_score += 12
    elif metrics["hashtag_count"] > 10:
        eng_score -= 10  # Hashtag spam
    if "?" in text:
        eng_score += 10  # Conversation starter
    if re.search(r'[\U00010000-\U0010ffff]', text):
        eng_score += 8   # Emojis for visual engagement
    if metrics["paragraph_count"] > 1:
        eng_score += 10  # Good spacing/skimmability
    eng_score = min(100, max(20, eng_score))

    # 5. Overall Composite Score
    overall = int((eng_score * 0.35) + (hook_score * 0.25) + (readability_score * 0.20) + (cta_score * 0.20))
    overall = min(100, max(10, overall))

    return {
        "overall_score": overall,
        "engagement_potential": eng_score,
        "hook_strength": hook_score,
        "readability": readability_score,
        "cta_strength": cta_score,
        "readability_grade": readability_grade
    }


def generate_rule_recommendations(text: str, metrics: Dict[str, Any], scores: Dict[str, Any], sentiment: Dict[str, Any]) -> List[Dict[str, Any]]:
    recommendations = []
    
    # 1. Hook recommendation
    if scores["hook_strength"] < 65:
        recommendations.append({
            "priority": "High",
            "category": "Hook Optimization",
            "title": "Strengthen the opening hook",
            "explanation": "Your first sentence determines whether users stop scrolling. Start with a provocative question, bold claim, or intriguing statistic to grab immediate attention."
        })

    # 2. CTA recommendation
    if scores["cta_strength"] < 60:
        recommendations.append({
            "priority": "High",
            "category": "Call to Action",
            "title": "Add a clear call to action (CTA)",
            "explanation": "No clear action prompt was detected. Ask a direct question ('What's your take?'), ask users to save/share, or guide them to the link in bio to boost engagement."
        })

    # 3. Readability & Formatting
    if scores["readability"] < 55:
        recommendations.append({
            "priority": "Medium",
            "category": "Readability",
            "title": "Shorten sentences & simplify phrasing",
            "explanation": "Social readers skim content. Break long, multi-clause sentences into concise 10-15 word thoughts and use simpler vocabulary."
        })

    if metrics["paragraph_count"] <= 1 and metrics["word_count"] > 50:
        recommendations.append({
            "priority": "Medium",
            "category": "Formatting",
            "title": "Break text into bite-sized paragraphs",
            "explanation": "Large text blocks cause reader fatigue. Use 1-2 sentence paragraphs and whitespace to make your post effortless to scan on mobile screens."
        })

    # 4. Hashtag recommendation
    if metrics["hashtag_count"] == 0:
        recommendations.append({
            "priority": "Medium",
            "category": "Discoverability",
            "title": "Incorporate 2-4 targeted hashtags",
            "explanation": "Add niche-specific hashtags (e.g. #ContentStrategy, #Productivity) at the end to expand search discovery without cluttering the reading flow."
        })
    elif metrics["hashtag_count"] > 8:
        recommendations.append({
            "priority": "Low",
            "category": "Discoverability",
            "title": "Reduce hashtag overload",
            "explanation": "Using more than 5-6 hashtags can look spammy and reduce engagement. Stick to the 3-5 most relevant tags for your core topic."
        })

    # 5. Length & platform fit
    if metrics["word_count"] < 15:
        recommendations.append({
            "priority": "High",
            "category": "Content Depth",
            "title": "Expand content depth and context",
            "explanation": "The text is very brief. Provide concrete context, actionable takeaways, or a short narrative to deliver meaningful value."
        })
    elif metrics["word_count"] > 350:
        recommendations.append({
            "priority": "Low",
            "category": "Content Length",
            "title": "Consider condensing for short-form channels",
            "explanation": "For platforms like X (Twitter) or Instagram, consider condensing into key bullet points or splitting into a multi-part carousel/thread."
        })

    # Ensure at least 3 high quality recommendations
    general_tips = [
        {
            "priority": "Low",
            "category": "Visuals & Formatting",
            "title": "Add subtle emojis as bullet anchors",
            "explanation": "Use 2-3 tasteful emojis as bullet point markers or tone enhancers to increase visual skimmability on mobile feeds."
        },
        {
            "priority": "Low",
            "category": "Distribution",
            "title": "Pin your most insightful comment",
            "explanation": "Add an immediate follow-up comment providing extra context, resource links, or answering common questions to stimulate discussions."
        },
        {
            "priority": "Medium",
            "category": "Engagement",
            "title": "Engage within the first 60 minutes",
            "explanation": "Respond to every early comment quickly. High early conversation velocity signals social algorithms to distribute your post wider."
        }
    ]
    
    for tip in general_tips:
        if len(recommendations) >= 3:
            break
        if not any(r["title"] == tip["title"] for r in recommendations):
            recommendations.append(tip)

    return recommendations


def generate_fallback_improved_post(text: str, metrics: Dict[str, Any], keywords: List[Dict[str, Any]]) -> Dict[str, str]:
    """Provides structured, high-quality post rewrites locally without needing an AI API key."""
    cleaned = text.strip()
    lines = [l.strip() for l in cleaned.split("\n") if l.strip()]
    first_line = lines[0] if lines else "Here is what you need to know today:"
    body_lines = lines[1:] if len(lines) > 1 else lines

    kw_tags = " ".join([f"#{kw['word'].capitalize()}" for kw in keywords[:3]]) if keywords else "#Growth #Strategy #SocialPulse"

    # 1. Engaging / Hook-driven version
    engaging_version = (
        f"💡 {first_line.rstrip('.:;?!')} — here's why this matters:\n\n"
        + "\n\n".join([f"👉 {line}" for line in body_lines[:4]]) + "\n\n"
        + "🎯 The takeaway: Consistent focus wins every time.\n\n"
        + "💬 What's your experience with this? Drop your thoughts below!\n\n"
        + f"{kw_tags}"
    )

    # 2. Professional / LinkedIn version
    professional_version = (
        f"Key insight for leaders and practitioners:\n\n"
        f"\"{first_line}\"\n\n"
        + "\n".join([f"• {line}" for line in body_lines[:5]]) + "\n\n"
        + "Agree or disagree? Let's discuss in the comments.\n\n"
        + f"{kw_tags}"
    )

    # 3. Short & Punchy / X (Twitter) version
    short_body = " ".join(body_lines[:2]) if body_lines else first_line
    if len(short_body) > 160:
        short_body = short_body[:157] + "..."
    punchy_version = (
        f"🔥 {first_line}\n\n"
        f"{short_body}\n\n"
        f"Save this for later 📌\n"
        f"{kw_tags}"
    )

    return {
        "engaging": engaging_version,
        "professional": professional_version,
        "punchy": punchy_version,
        "selected_default": engaging_version
    }


def analyze_content(text: str) -> Dict[str, Any]:
    metrics = calculate_metrics(text)
    sentiment = calculate_sentiment(text)
    keywords = extract_keywords(text)
    scores = calculate_quality_scores(text, metrics, sentiment)
    recommendations = generate_rule_recommendations(text, metrics, scores, sentiment)
    fallback_improved = generate_fallback_improved_post(text, metrics, keywords)

    return {
        "text": text,
        "metrics": metrics,
        "sentiment": sentiment,
        "keywords": keywords,
        "quality_scores": scores,
        "recommendations": recommendations,
        "improved_post": fallback_improved
    }
