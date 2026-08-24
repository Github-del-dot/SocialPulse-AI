import React, { useState } from 'react';
import { Copy, Check, FileText, Scan, Layers } from 'lucide-react';
import { ExtractionDetails } from '../types';

interface ExtractedTextViewerProps {
  extraction: ExtractionDetails;
  filename: string;
}

export const ExtractedTextViewer: React.FC<ExtractedTextViewerProps> = ({
  extraction,
  filename,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(extraction.extracted_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is restricted
      const textarea = document.createElement('textarea');
      textarea.value = extraction.extracted_text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getMethodBadge = () => {
    if (extraction.method === 'pdf_ocr' || extraction.is_scanned) {
      return {
        label: 'Scanned Document (OCR)',
        icon: Scan,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/30',
      };
    }
    if (extraction.method === 'image_ocr') {
      return {
        label: 'Image OCR Extraction',
        icon: Scan,
        color: 'text-indigo-400',
        bg: 'bg-indigo-500/10',
        border: 'border-indigo-500/30',
      };
    }
    return {
      label: 'Native PDF Text',
      icon: FileText,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
    };
  };

  const badge = getMethodBadge();
  const BadgeIcon = badge.icon;

  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Extracted Content
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
              {filename} {extraction.page_count > 1 ? `(${extraction.page_count} pages)` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Method Badge */}
          <span
            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.bg} ${badge.color} ${badge.border}`}
          >
            <BadgeIcon className="w-3 h-3" />
            <span>{badge.label}</span>
          </span>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition cursor-pointer"
            title="Copy extracted text"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content Container */}
      <div className="relative rounded-xl bg-slate-950/70 border border-slate-800/80 p-4 max-h-72 overflow-y-auto font-mono text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap selection:bg-indigo-500 selection:text-white">
        {extraction.extracted_text}
      </div>

      {/* Content Footer Info */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span>{extraction.extracted_text.length.toLocaleString()} characters</span>
        <span>Formatting preserved</span>
      </div>
    </div>
  );
};
