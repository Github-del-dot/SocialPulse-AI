import React from 'react';
import { AlertCircle, RotateCcw, FileQuestion, ServerCrash, RefreshCw } from 'lucide-react';

interface ErrorAlertProps {
  error: string;
  onRetry: () => void;
  onReset: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, onRetry, onReset }) => {
  const isNoText = error.toLowerCase().includes('no readable text') || error.toLowerCase().includes('no text');
  const isServerError = error.toLowerCase().includes('server') || error.toLowerCase().includes('failed to fetch');

  return (
    <div className="w-full max-w-xl mx-auto p-6 rounded-2xl bg-rose-950/40 border border-rose-500/30 backdrop-blur-md shadow-2xl space-y-4">
      <div className="flex items-start space-x-3.5">
        <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400 shrink-0">
          {isNoText ? (
            <FileQuestion className="w-6 h-6" />
          ) : isServerError ? (
            <ServerCrash className="w-6 h-6" />
          ) : (
            <AlertCircle className="w-6 h-6" />
          )}
        </div>

        <div className="space-y-1 flex-1">
          <h3 className="text-base font-bold text-rose-200">
            {isNoText
              ? 'No Readable Content Found'
              : isServerError
              ? 'Connection or Server Error'
              : 'Processing Encountered an Issue'}
          </h3>
          <p className="text-xs text-rose-300/90 leading-relaxed">{error}</p>
        </div>
      </div>

      <div className="flex items-center justify-end space-x-3 pt-2 border-t border-rose-500/20">
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
        >
          Choose Different File
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Analysis</span>
        </button>
      </div>
    </div>
  );
};
