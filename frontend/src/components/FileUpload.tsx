import React, { useState, useRef, useEffect, DragEvent, ChangeEvent } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Zap,
  Flame,
  FileCheck,
  Edit3,
  Layers,
  BarChart2,
  Share2,
  ClipboardPaste,
  CheckCircle2
} from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onTextSubmit: (text: string, title?: string) => void;
  onAnalyze: () => void;
  selectedFile: File | null;
  onClearFile: () => void;
  isLoading: boolean;
  error: string | null;
}

const ALLOWED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
];

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'];
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

// Interactive sample datasets for 1-click test drive
const SAMPLES = [
  {
    id: 'linkedin-viral',
    label: 'Viral Hook Draft',
    icon: Flame,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    title: 'LinkedIn Viral Framework Draft',
    content: `Why do 92% of SaaS founders fail at social distribution?

Because they treat social media like a broadcast megaphone instead of a conversation starter.

Here are 3 simple rules we used to reach 2.4M organic impressions in 90 days:

1. Stop opening with "I am thrilled to announce..."
Start with a controversial data point or a painful mistake instead.

2. One idea per post
If your reader has to think about 3 separate concepts, they will scroll away.

3. The first comment is where the deal is closed
Always drop a valuable resource link or thought-provoking prompt in the comments immediately after posting.

What is your biggest struggle with organic social reach right now? Drop your thoughts below!

#GrowthStrategy #SaaS #ContentMarketing #Leadership`
  },
  {
    id: 'product-launch',
    label: 'Launch Announcement',
    icon: Sparkles,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    title: 'Product 2.0 Launch Copy',
    content: `We spent 8 months rebuilding our entire engine from scratch. Today, SocialPulse 2.0 is live. 🚀

Here is what is new:
- ⚡ 10x faster OCR processing for infographics & slides
- 📊 Instant Flesch readability & hook strength scoring
- 🎯 Platform-tailored rewrites for LinkedIn, X, and Instagram

Try it free today and let us know what you think! Link in bio.

#ProductLaunch #BuildInPublic #AI #MarketingTools`
  },
  {
    id: 'short-thread',
    label: 'Punchy X / Twitter Thread',
    icon: Zap,
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    title: 'High-Impact Short Post',
    content: `Stop trying to please everyone on social media.

The most engaging posts have a clear point of view, crisp formatting, and an obvious call to action.

Save this for your next draft 📌

#CreatorTips #SocialPulse`
  }
];

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onTextSubmit,
  onAnalyze,
  selectedFile,
  onClearFile,
  isLoading,
  error,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'text'>('upload');
  const [pastedText, setPastedText] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isClipboardImage, setIsClipboardImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File, isFromClipboard = false) => {
    setValidationError(null);
    setIsClipboardImage(isFromClipboard);

    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.includes(ext);
    const isValidType = ALLOWED_TYPES.includes(file.type) || isValidExt;

    if (!isValidType) {
      setValidationError(`Unsupported file type "${file.name}". Please upload a PDF or image (PNG, JPG, WEBP).`);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setValidationError(`File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 15 MB limit.`);
      return;
    }

    if (file.size === 0) {
      setValidationError('The selected file is empty.');
      return;
    }

    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    setActiveTab('upload');
    onFileSelect(file);
  };

  // Listen for global paste events (Ctrl+V) for screenshots or copied images
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      // Don't intercept if user is typing into the textarea
      if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') {
        return;
      }

      if (e.clipboardData && e.clipboardData.items) {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.type.indexOf('image') !== -1) {
            const blob = item.getAsFile();
            if (blob) {
              e.preventDefault();
              const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
              const file = new File([blob], `clipboard_screenshot_${timestamp}.png`, {
                type: blob.type || 'image/png',
              });
              validateAndSetFile(file, true);
              return;
            }
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => {
      window.removeEventListener('paste', handleGlobalPaste);
    };
  }, []);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0], false);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0], false);
    }
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsClipboardImage(false);
    setValidationError(null);
    onClearFile();
  };

  const handleSampleClick = (sample: typeof SAMPLES[0]) => {
    setActiveTab('text');
    setPastedText(sample.content);
    setValidationError(null);
  };

  const handleTextAnalyze = () => {
    if (!pastedText.trim()) {
      setValidationError('Please paste or write post content to analyze.');
      return;
    }
    onTextSubmit(pastedText.trim(), 'Interactive Post Draft');
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const isPDF = selectedFile?.name.toLowerCase().endsWith('.pdf');

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Hero Badge & Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>AI-Powered Content & Social Intelligence</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
          Turn your content into <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
            stronger social posts.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Upload PDF documents, paste screenshots directly (<kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-xs border border-slate-700">Ctrl+V</kbd>), or craft drafts to extract text, score engagement potential, and generate viral rewrites.
        </p>

        {/* 1-Click Interactive Demo Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">⚡ Quick Test:</span>
          {SAMPLES.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSampleClick(s)}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition hover:scale-105 cursor-pointer ${s.color}`}
                title={`Load "${s.title}"`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setActiveTab('upload');
              setValidationError(null);
            }}
            className={`flex items-center space-x-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document / Image</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('text');
              setValidationError(null);
            }}
            className={`flex items-center space-x-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'text'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Paste / Write Post Draft</span>
          </button>
        </div>
      </div>

      {/* Mode 1: File Upload Box */}
      {activeTab === 'upload' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center transition-all duration-300 backdrop-blur-md ${
            isDragOver
              ? 'border-indigo-500 bg-indigo-950/30 scale-[1.01] shadow-2xl shadow-indigo-500/10'
              : selectedFile
              ? 'border-indigo-500/40 bg-slate-900/80 shadow-xl'
              : 'border-slate-800/90 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60 shadow-xl'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            onChange={handleFileInputChange}
            className="hidden"
            id="file-upload-input"
            disabled={isLoading}
          />

          {!selectedFile ? (
            <div className="space-y-5">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
                <Upload className="w-10 h-10 animate-bounce" />
              </div>

              <div className="space-y-1.5">
                <p className="text-lg sm:text-xl font-bold text-slate-100">
                  Drag & drop file here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-indigo-400 hover:text-indigo-300 underline font-semibold cursor-pointer"
                  >
                    Browse Files
                  </button>
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Supports PDF documents, PNG/JPG images, or press <span className="text-indigo-300 font-semibold">Ctrl+V</span> to paste clipboard screenshots.
                </p>
              </div>

              {/* Supported Badges */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-rose-400" />
                  <span>PDF Document</span>
                </span>
                <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center space-x-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>PNG / JPG Creative</span>
                </span>
                <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center space-x-1.5">
                  <ClipboardPaste className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ctrl+V Screenshot</span>
                </span>
              </div>
            </div>
          ) : (
            /* File Selected State */
            <div className="space-y-6">
              <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-800/90 border border-slate-700 text-left shadow-lg">
                <div className="flex items-center space-x-4 min-w-0">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-xl border border-slate-600 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                      {isPDF ? <FileText className="w-8 h-8 text-rose-400" /> : <ImageIcon className="w-8 h-8 text-emerald-400" />}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-base font-bold text-slate-100 truncate max-w-xs sm:max-w-md">
                        {selectedFile.name}
                      </p>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shrink-0">
                        {isClipboardImage
                          ? '📸 Clipboard Screenshot'
                          : isPDF
                          ? 'PDF Document'
                          : 'Image (OCR)'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatFileSize(selectedFile.size)} • Ready for instant social intelligence analysis
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Remove file"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm font-semibold transition cursor-pointer"
                >
                  Change File
                </button>

                <button
                  type="button"
                  onClick={onAnalyze}
                  disabled={isLoading}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-bold shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isLoading ? 'Processing Document...' : 'Analyze Content'}</span>
                  {!isLoading && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Direct Text Draft Input */}
      {activeTab === 'text' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800/90 shadow-xl space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-bold text-slate-200">Post Draft Editor</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-400">
              <span>{pastedText.split(/\s+/).filter(Boolean).length} words</span>
              <span>•</span>
              <span className={pastedText.length > 280 ? 'text-amber-400 font-medium' : ''}>
                {pastedText.length} chars
              </span>
            </div>
          </div>

          <textarea
            rows={8}
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              setValidationError(null);
            }}
            placeholder="Paste your post draft, caption, article excerpt, or carousel script here..."
            className="w-full rounded-2xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            {/* Platform char hints */}
            <div className="flex items-center space-x-2 text-[11px] text-slate-500">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400">X: 280</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400">LinkedIn: 3,000</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400">IG: 2,200</span>
            </div>

            <button
              type="button"
              onClick={handleTextAnalyze}
              disabled={isLoading || !pastedText.trim()}
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-bold shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isLoading ? 'Analyzing...' : 'Analyze Draft'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Feature Value-Prop Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/40 transition-colors space-y-2">
          <div className="p-2 w-fit rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <BarChart2 className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-200">5-Dimensional Quality Scoring</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Composite metrics for Hook Strength, Flesch Readability, CTA Power, and Virality Potential.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-purple-500/40 transition-colors space-y-2">
          <div className="p-2 w-fit rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-200">Cross-Platform AI Rewrites</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Instant variations tailored for high conversion, LinkedIn thought leadership, and short X posts.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-emerald-500/40 transition-colors space-y-2">
          <div className="p-2 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-200">Zero-Config OCR & PDFs</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Native block layout parsing, scanned PDF handling, and browser-powered OCR fallback.
          </p>
        </div>
      </div>

      {/* Inline Validation Alert */}
      {(validationError || error) && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-start space-x-3 text-rose-300 text-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-200">Attention</p>
            <p className="mt-0.5 text-xs text-rose-300/90">{validationError || error}</p>
          </div>
        </div>
      )}
    </div>
  );
};
