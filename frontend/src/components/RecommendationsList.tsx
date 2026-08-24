import React from 'react';
import { Lightbulb, AlertCircle, AlertTriangle, Info, CheckCircle, Sparkles } from 'lucide-react';
import { Recommendation } from '../types';

interface RecommendationsListProps {
  recommendations: Recommendation[];
  aiEnhanced?: boolean;
}

export const RecommendationsList: React.FC<RecommendationsListProps> = ({
  recommendations,
  aiEnhanced = false,
}) => {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const getPriorityBadge = (priority: 'High' | 'Medium' | 'Low') => {
    switch (priority) {
      case 'High':
        return {
          icon: AlertCircle,
          label: 'High Priority',
          bg: 'bg-rose-500/10',
          text: 'text-rose-400',
          border: 'border-rose-500/30',
        };
      case 'Medium':
        return {
          icon: AlertTriangle,
          label: 'Medium Priority',
          bg: 'bg-amber-500/10',
          text: 'text-amber-400',
          border: 'border-amber-500/30',
        };
      default:
        return {
          icon: Info,
          label: 'Suggestion',
          bg: 'bg-indigo-500/10',
          text: 'text-indigo-400',
          border: 'border-indigo-500/30',
        };
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Engagement & Content Recommendations
            </h3>
            <p className="text-xs text-slate-500">
              Actionable enhancements to elevate post reach, click-throughs, and virality.
            </p>
          </div>
        </div>

        {aiEnhanced && (
          <span className="hidden sm:inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>AI Optimized</span>
          </span>
        )}
      </div>

      <div className="space-y-3 pt-2">
        {recommendations.map((rec, index) => {
          const badge = getPriorityBadge(rec.priority);
          const BadgeIcon = badge.icon;

          return (
            <div
              key={index}
              className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 hover:border-slate-600 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <h4 className="text-sm font-bold text-slate-100 truncate">{rec.title}</h4>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {rec.category && (
                    <span className="hidden md:inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                      {rec.category}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                  >
                    <BadgeIcon className="w-3 h-3" />
                    <span>{rec.priority}</span>
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300/90 leading-relaxed pl-7">{rec.explanation}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
