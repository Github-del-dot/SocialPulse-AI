import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ProcessingProgress } from './components/ProcessingProgress';
import { ScoreGauge } from './components/ScoreGauge';
import { MetricsGrid } from './components/MetricsGrid';
import { SentimentCard } from './components/SentimentCard';
import { KeywordsCard } from './components/KeywordsCard';
import { RecommendationsList } from './components/RecommendationsList';
import { ExtractedTextViewer } from './components/ExtractedTextViewer';
import { PostImprover } from './components/PostImprover';
import { ErrorAlert } from './components/ErrorAlert';
import { AnalysisResponse, HealthStatus } from './types';
import { checkHealth, analyzeFile, analyzeText } from './api';
import { RotateCcw, Download, Sparkles, CheckCircle2, FileText, ArrowLeft } from 'lucide-react';

export function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [results, setResults] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkHealth().then(setHealth).catch(() => null);
  }, []);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setError(null);
    setResults(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError(null);
    setStageIndex(0);

    try {
      const data = await analyzeFile(selectedFile, (stg) => {
        setStageIndex(stg);
      });
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during document analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = async (text: string, title?: string) => {
    setIsLoading(true);
    setError(null);
    setStageIndex(0);

    try {
      setStageIndex(1);
      setTimeout(() => setStageIndex(2), 300);
      setTimeout(() => setStageIndex(3), 800);
      const data = await analyzeText(text, title || 'Post Draft', 'Direct Input');
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze post content.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResults(null);
    setError(null);
    setStageIndex(0);
  };

  const handleExportJSON = () => {
    if (!results) return;
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socialpulse-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Header health={health} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* State 1: Loading / Processing */}
        {isLoading && (
          <div className="py-12 animate-in fade-in zoom-in-95 duration-200">
            <ProcessingProgress
              currentStageIndex={stageIndex}
              stages={
                selectedFile?.name.toLowerCase().endsWith('.pdf')
                  ? ['Uploading document', 'Reading document', 'Extracting text', 'Analyzing content & sentiment', 'Preparing recommendations']
                  : ['Uploading document', 'Reading document', 'Running OCR', 'Analyzing content & sentiment', 'Preparing recommendations']
              }
            />
          </div>
        )}

        {/* State 2: Error Alert */}
        {!isLoading && error && (
          <div className="py-8 animate-in fade-in duration-200">
            <ErrorAlert
              error={error}
              onRetry={selectedFile ? handleAnalyze : handleReset}
              onReset={handleReset}
            />
          </div>
        )}

        {/* State 3: Empty / Upload Form State */}
        {!isLoading && !results && !error && (
          <div className="py-2 sm:py-6 animate-in fade-in duration-300">
            <FileUpload
              onFileSelect={handleFileSelect}
              onTextSubmit={handleTextSubmit}
              onAnalyze={handleAnalyze}
              selectedFile={selectedFile}
              onClearFile={handleClearFile}
              isLoading={isLoading}
              error={error}
            />
          </div>
        )}

        {/* State 4: Results Dashboard */}
        {!isLoading && results && (
          <div className="space-y-8 animate-in fade-in-50 duration-500">
            {/* Action Bar & Quick Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Content Intelligence Report
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Analysis Complete</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Source: <span className="text-slate-200 font-semibold">{results.filename}</span> •{' '}
                  {(results.file_size / 1024).toFixed(1)} KB • Extracted via{' '}
                  <span className="text-indigo-400 font-semibold capitalize">
                    {results.extraction.method.replace(/_/g, ' ')}
                  </span>
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
                  title="Export analysis data to JSON"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Analyze Another</span>
                </button>
              </div>
            </div>

            {/* Executive AI Summary Banner if present */}
            {results.executive_summary && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/30 flex items-start space-x-3 shadow-lg">
                <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Executive AI Audit
                  </p>
                  <p className="text-sm text-slate-200 mt-0.5">{results.executive_summary}</p>
                </div>
              </div>
            )}

            {/* Top Score Gauges Ribbon */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              <ScoreGauge
                title="Overall Score"
                score={results.quality_scores.overall_score}
                subtitle="Composite quality"
                size="lg"
                highlight={true}
              />
              <ScoreGauge
                title="Engagement Potential"
                score={results.quality_scores.engagement_potential}
                subtitle="Reach & conversation"
              />
              <ScoreGauge
                title="Hook Strength"
                score={results.quality_scores.hook_strength}
                subtitle="Stop-scroll factor"
              />
              <ScoreGauge
                title="Readability"
                score={results.quality_scores.readability}
                subtitle={results.quality_scores.readability_grade}
              />
              <ScoreGauge
                title="CTA Strength"
                score={results.quality_scores.cta_strength}
                subtitle="Action prompt rating"
              />
            </div>

            {/* Content Statistics Grid */}
            <MetricsGrid metrics={results.metrics} />

            {/* Two-Column Deep Dive Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Extracted Content & Sentiment/Topics */}
              <div className="lg:col-span-6 space-y-6">
                <ExtractedTextViewer
                  extraction={results.extraction}
                  filename={results.filename}
                />
                <SentimentCard sentiment={results.sentiment} />
                <KeywordsCard keywords={results.keywords} />
              </div>

              {/* Right Column: AI Post Improver & Strategic Recommendations */}
              <div className="lg:col-span-6 space-y-6">
                <PostImprover
                  originalText={results.extraction.extracted_text}
                  improvedVersions={results.improved_post}
                  aiEnhanced={results.ai_enhanced}
                />
                <RecommendationsList
                  recommendations={results.recommendations}
                  aiEnhanced={results.ai_enhanced}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} SocialPulse AI. All rights reserved.</p>
          <p className="text-slate-500">
            Powered by PyMuPDF • Tesseract & WebAssembly OCR • Gemini 2.5 Flash • FastAPI • React & Tailwind
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
