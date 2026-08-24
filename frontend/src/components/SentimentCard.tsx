import React from 'react';
import { Smile, Meh, Frown, Sparkles } from 'lucide-react';
import { SentimentAnalysis } from '../types';

interface SentimentCardProps {
  sentiment: SentimentAnalysis;
}

export const SentimentCard: React.FC<SentimentCardProps> = ({ sentiment }) => {
  const getBadge = () => {
    switch (sentiment.label) {
      case 'Positive':
        return {
          icon: Smile,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          badgeText: 'Positive Tone',
        };
      case 'Negative':
        return {
          icon: Frown,
          color: 'text-rose-400',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          badgeText: 'Critical / Negative Tone',
        };
      default:
        return {
          icon: Meh,
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          badgeText: 'Neutral / Informational',
        };
    }
  };

  const badge = getBadge();
  const Icon = badge.icon;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Sentiment & Tone</h3>
        <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.color} border ${badge.border}`}>
          <Icon className="w-3.5 h-3.5" />
          <span>{badge.badgeText}</span>
        </div>
      </div>

      {/* Distribution Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span className="text-emerald-400">Positive {sentiment.positive_score}%</span>
          <span className="text-amber-400">Neutral {sentiment.neutral_score}%</span>
          <span className="text-rose-400">Negative {sentiment.negative_score}%</span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-800 flex overflow-hidden">
          <div
            style={{ width: `${sentiment.positive_score}%` }}
            className="bg-emerald-500 transition-all duration-700"
            title={`Positive: ${sentiment.positive_score}%`}
          />
          <div
            style={{ width: `${sentiment.neutral_score}%` }}
            className="bg-amber-500 transition-all duration-700"
            title={`Neutral: ${sentiment.neutral_score}%`}
          />
          <div
            style={{ width: `${sentiment.negative_score}%` }}
            className="bg-rose-500 transition-all duration-700"
            title={`Negative: ${sentiment.negative_score}%`}
          />
        </div>
      </div>

      {/* Tone Keywords */}
      {sentiment.key_sentiment_words && sentiment.key_sentiment_words.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Detected Tone Words</p>
          <div className="flex flex-wrap gap-1.5">
            {sentiment.key_sentiment_words.map((word) => (
              <span
                key={word}
                className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"
              >
                "{word}"
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
