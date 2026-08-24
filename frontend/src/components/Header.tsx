import React from 'react';
import { Sparkles, Activity, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { HealthStatus } from '../types';

interface HeaderProps {
  health: HealthStatus | null;
}

export const Header: React.FC<HeaderProps> = ({ health }) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Activity className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-white">SocialPulse</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                AI 2.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Turn your content into stronger social posts
            </p>
          </div>
        </div>

        {/* System Status Indicators */}
        <div className="flex items-center space-x-3">
          {health ? (
            <div className="flex items-center space-x-2">
              <div
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                  health.ai_available
                    ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
                }`}
                title={
                  health.ai_available
                    ? 'Gemini AI Engine is connected & active'
                    : 'Operating with built-in rule engine (No API key needed)'
                }
              >
                {health.ai_available ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Gemini AI Connected</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Local Rule Engine Active</span>
                  </>
                )}
              </div>

              <div
                className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                  health.tesseract_available
                    ? 'bg-slate-900 border-slate-700 text-slate-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                <span>OCR Ready</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-xs text-slate-500">
              <div className="w-2 h-2 rounded-full bg-slate-600 animate-ping" />
              <span>Connecting...</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
