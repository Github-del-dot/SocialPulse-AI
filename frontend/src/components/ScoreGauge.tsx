import React from 'react';

interface ScoreGaugeProps {
  title: string;
  score: number;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  highlight?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  title,
  score,
  subtitle,
  size = 'md',
  highlight = false,
}) => {
  const getScoreColor = (val: number) => {
    if (val >= 75) return { text: 'text-emerald-400', stroke: '#34d399', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
    if (val >= 50) return { text: 'text-amber-400', stroke: '#fbbf24', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
    return { text: 'text-rose-400', stroke: '#f87171', bg: 'bg-rose-500/10', border: 'border-rose-500/20' };
  };

  const colors = getScoreColor(score);
  const radius = size === 'lg' ? 44 : size === 'md' ? 32 : 24;
  const strokeWidth = size === 'lg' ? 7 : size === 'md' ? 5 : 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const viewBoxSize = (radius + strokeWidth) * 2;

  return (
    <div
      className={`p-4 rounded-2xl border transition-all duration-200 ${
        highlight
          ? 'bg-gradient-to-b from-indigo-950/40 to-slate-900 border-indigo-500/40 shadow-lg shadow-indigo-500/10'
          : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline space-x-1.5">
            <span className={`font-extrabold tracking-tight ${size === 'lg' ? 'text-3xl' : 'text-2xl'} ${colors.text}`}>
              {score}
            </span>
            <span className="text-xs text-slate-500 font-medium">/100</span>
          </div>
          {subtitle && <p className="text-[11px] text-slate-400 font-medium">{subtitle}</p>}
        </div>

        {/* Circular SVG Gauge */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg
            width={viewBoxSize}
            height={viewBoxSize}
            className="transform -rotate-90"
          >
            {/* Background Circle */}
            <circle
              cx={viewBoxSize / 2}
              cy={viewBoxSize / 2}
              r={radius}
              stroke="#1e293b"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Value Arc */}
            <circle
              cx={viewBoxSize / 2}
              cy={viewBoxSize / 2}
              r={radius}
              stroke={colors.stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
