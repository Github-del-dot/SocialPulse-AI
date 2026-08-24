export interface DocumentMetrics {
  word_count: number;
  char_count: number;
  char_count_no_spaces: number;
  sentence_count: number;
  paragraph_count: number;
  reading_time_seconds: number;
  hashtags: string[];
  hashtag_count: number;
  mentions: string[];
  mention_count: number;
  urls: string[];
  url_count: number;
  avg_word_length: number;
}

export interface SentimentAnalysis {
  label: 'Positive' | 'Neutral' | 'Negative';
  score: number;
  positive_score: number;
  neutral_score: number;
  negative_score: number;
  key_sentiment_words: string[];
}

export interface KeywordItem {
  word: string;
  count: number;
  relevance: number;
}

export interface QualityScores {
  overall_score: number;
  engagement_potential: number;
  hook_strength: number;
  readability: number;
  cta_strength: number;
  readability_grade: string;
}

export interface Recommendation {
  priority: 'High' | 'Medium' | 'Low';
  category?: string;
  title: string;
  explanation: string;
}

export interface ImprovedPostVersions {
  engaging: string;
  professional: string;
  punchy: string;
  suggested_hashtags?: string[];
  best_posting_times?: string;
  selected_default?: string;
}

export interface ExtractionDetails {
  method: 'pdf_native_text' | 'pdf_ocr' | 'image_ocr' | string;
  page_count: number;
  is_scanned: boolean;
  extracted_text: string;
}

export interface AnalysisResponse {
  success: boolean;
  filename: string;
  file_size: number;
  extraction: ExtractionDetails;
  stages: string[];
  metrics: DocumentMetrics;
  sentiment: SentimentAnalysis;
  keywords: KeywordItem[];
  quality_scores: QualityScores;
  recommendations: Recommendation[];
  improved_post: ImprovedPostVersions;
  ai_enhanced: boolean;
  executive_summary?: string | null;
}

export interface HealthStatus {
  status: string;
  product: string;
  ai_available: boolean;
  tesseract_available: boolean;
  tesseract_path?: string | null;
}
