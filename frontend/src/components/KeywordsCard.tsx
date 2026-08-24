import React from 'react';
import { Tag, Sparkles } from 'lucide-react';
import { KeywordItem } from '../types';

interface KeywordsCardProps {
  keywords: KeywordItem[];
}

export const KeywordsCard: React.FC<KeywordsCardProps> = ({ keywords }) => {
  if (!keywords || keywords.length === 0) {
    return null;
  }

  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Keywords & Topics</h3>
        <span className="text-xs text-slate-500">{keywords.length} topics detected</span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {keywords.map((item) => (
          <div
            key={item.word}
            className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-indigo-500/50 hover:bg-slate-800 transition-colors"
          >
            <Tag className="w-3 h-3 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-200 capitalize">{item.word}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-900 text-slate-400 font-medium">
              ×{item.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
