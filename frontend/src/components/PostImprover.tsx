import React, { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw, Send, Share2, MessageSquare, Flame, Briefcase, Zap } from 'lucide-react';
import { ImprovedPostVersions } from '../types';
import { customImprove } from '../api';

interface PostImproverProps {
  originalText: string;
  improvedVersions: ImprovedPostVersions;
  aiEnhanced: boolean;
}

export const PostImprover: React.FC<PostImproverProps> = ({
  originalText,
  improvedVersions,
  aiEnhanced,
}) => {
  const [activeTab, setActiveTab] = useState<'engaging' | 'professional' | 'punchy'>('engaging');
  const [customText, setCustomText] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedTone, setSelectedTone] = useState('engaging');

  const currentContent = customText || improvedVersions[activeTab] || improvedVersions.engaging || originalText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = currentContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleToneRegenerate = async (tone: string) => {
    setSelectedTone(tone);
    setIsGenerating(true);
    try {
      const res = await customImprove(originalText, tone, activeTab);
      setCustomText(res.improved_text);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTabChange = (tab: 'engaging' | 'professional' | 'punchy') => {
    setActiveTab(tab);
    setCustomText(null); // reset custom rewrite to standard template for that tab
  };

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-indigo-500/30 shadow-xl shadow-indigo-500/5 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white tracking-tight">Improve My Post</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {aiEnhanced ? 'AI-Rewritten' : 'Smart Rule-Optimized'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              High-converting variations tailored for reach, conversation, and clarity.
            </p>
          </div>
        </div>

        {/* Copy Button */}
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center justify-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-white" />
              <span>Copied to Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy Improved Post</span>
            </>
          )}
        </button>
      </div>

      {/* Variation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => handleTabChange('engaging')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'engaging'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>High Engagement</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('professional')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'professional'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Professional / Thought Leadership</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('punchy')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'punchy'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Punchy / Short-form</span>
          </button>
        </div>

        {/* Tone Switcher */}
        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-slate-500 font-medium hidden sm:inline">Tone:</span>
          {['engaging', 'inspirational', 'educational', 'urgent'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleToneRegenerate(t)}
              disabled={isGenerating}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium capitalize border transition cursor-pointer ${
                selectedTone === t
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Post Display Card */}
      <div className="relative rounded-xl bg-slate-950 border border-slate-800/90 p-5 font-sans text-sm text-slate-200 leading-relaxed whitespace-pre-wrap selection:bg-indigo-500 selection:text-white">
        {isGenerating ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-2 text-indigo-400">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span className="text-xs font-medium text-slate-400">Crafting new variation...</span>
          </div>
        ) : (
          currentContent
        )}
      </div>

      {/* Suggested Hashtags */}
      {improvedVersions.suggested_hashtags && improvedVersions.suggested_hashtags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">
            Suggested Tags:
          </span>
          {improvedVersions.suggested_hashtags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Best Posting Time */}
      {improvedVersions.best_posting_times && (
        <p className="text-xs text-slate-400 italic">
          💡 <span className="font-semibold text-slate-300">Timing Tip:</span> {improvedVersions.best_posting_times}
        </p>
      )}
    </div>
  );
};
