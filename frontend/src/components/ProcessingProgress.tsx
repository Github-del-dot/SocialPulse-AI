import React from 'react';
import { Loader2, CheckCircle2, CircleDot, FileSearch, Sparkles, Cpu } from 'lucide-react';

interface ProcessingProgressProps {
  currentStageIndex: number;
  stages?: string[];
  isScannedOrImage?: boolean;
}

const DEFAULT_STAGES = [
  'Uploading document',
  'Reading document',
  'Extracting text / Running OCR',
  'Analyzing content & sentiment',
  'Preparing recommendations'
];

export const ProcessingProgress: React.FC<ProcessingProgressProps> = ({
  currentStageIndex,
  stages = DEFAULT_STAGES,
}) => {
  return (
    <div className="w-full max-w-xl mx-auto p-8 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-2xl space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
        </div>
        <h3 className="text-xl font-bold text-white">Analyzing Your Content</h3>
        <p className="text-xs text-slate-400">
          Extracting text, computing social metrics, and generating high-converting post recommendations.
        </p>
      </div>

      {/* Vertical Stepper */}
      <div className="space-y-3 pt-2">
        {stages.map((stage, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          const isUpcoming = idx > currentStageIndex;

          return (
            <div
              key={stage}
              className={`flex items-center space-x-3.5 p-3 rounded-xl transition-all duration-300 ${
                isCurrent
                  ? 'bg-indigo-950/40 border border-indigo-500/30 text-indigo-200'
                  : isDone
                  ? 'bg-slate-800/40 text-slate-300 border border-transparent'
                  : 'text-slate-500 border border-transparent'
              }`}
            >
              <div className="shrink-0 flex items-center justify-center w-6 h-6">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-in zoom-in-50" />
                ) : isCurrent ? (
                  <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                ) : (
                  <CircleDot className="w-4 h-4 text-slate-600" />
                )}
              </div>

              <div className="flex-1 flex items-center justify-between">
                <span className={`text-sm font-medium ${isCurrent ? 'text-indigo-200 font-semibold' : ''}`}>
                  {stage}
                </span>

                {isCurrent && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-medium">
                    In progress
                  </span>
                )}
                {isDone && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                    Done
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
