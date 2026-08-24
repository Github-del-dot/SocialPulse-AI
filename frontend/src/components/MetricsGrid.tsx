import React from 'react';
import { FileText, Type, Clock, Hash, AtSign, Link as LinkIcon, AlignLeft, BarChart3 } from 'lucide-react';
import { DocumentMetrics } from '../types';

interface MetricsGridProps {
  metrics: DocumentMetrics;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics }) => {
  const items = [
    {
      label: 'Word Count',
      value: metrics.word_count.toLocaleString(),
      subtext: `${metrics.char_count.toLocaleString()} characters`,
      icon: Type,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
    },
    {
      label: 'Reading Time',
      value: metrics.reading_time_seconds < 60 ? `${metrics.reading_time_seconds}s` : `${Math.ceil(metrics.reading_time_seconds / 60)} min`,
      subtext: 'Estimated read time',
      icon: Clock,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
    },
    {
      label: 'Sentences',
      value: metrics.sentence_count,
      subtext: `${metrics.paragraph_count} paragraph${metrics.paragraph_count !== 1 ? 's' : ''}`,
      icon: AlignLeft,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
    },
    {
      label: 'Avg Word Length',
      value: `${metrics.avg_word_length} ch`,
      subtext: 'Character density',
      icon: BarChart3,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
    },
    {
      label: 'Hashtags',
      value: metrics.hashtag_count,
      subtext: metrics.hashtag_count === 0 ? 'None found' : metrics.hashtags.slice(0, 2).join(' '),
      icon: Hash,
      color: 'text-pink-400',
      bg: 'bg-pink-500/10',
      border: 'border-pink-500/20',
    },
    {
      label: 'Mentions',
      value: metrics.mention_count,
      subtext: metrics.mention_count === 0 ? 'None found' : metrics.mentions.slice(0, 2).join(' '),
      icon: AtSign,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
    },
    {
      label: 'Links / URLs',
      value: metrics.url_count,
      subtext: metrics.url_count === 0 ? 'No external links' : `${metrics.url_count} link${metrics.url_count > 1 ? 's' : ''}`,
      icon: LinkIcon,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
    },
    {
      label: 'Char (No Space)',
      value: metrics.char_count_no_spaces.toLocaleString(),
      subtext: 'Core text length',
      icon: FileText,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/20',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Content Metrics</h3>
        <span className="text-xs text-slate-500">{metrics.word_count} total words</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 transition-colors"
            >
              <div className="flex items-center space-x-2 mb-2">
                <div className={`p-1.5 rounded-lg ${item.bg} border ${item.border} ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-400 truncate">{item.label}</span>
              </div>
              <p className="text-lg font-bold text-slate-100">{item.value}</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtext}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
