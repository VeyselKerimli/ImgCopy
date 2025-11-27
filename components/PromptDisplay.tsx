import React, { useState } from 'react';
import { GeneratedPrompts } from '../types';
import { Copy, Check, Globe } from 'lucide-react';
import { Button } from './Button';

interface PromptDisplayProps {
  prompts: GeneratedPrompts;
}

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompts }) => {
  const [copiedEn, setCopiedEn] = useState(false);
  const [copiedTr, setCopiedTr] = useState(false);

  const handleCopy = (text: string, isEn: boolean) => {
    navigator.clipboard.writeText(text);
    if (isEn) {
      setCopiedEn(true);
      setTimeout(() => setCopiedEn(false), 2000);
    } else {
      setCopiedTr(true);
      setTimeout(() => setCopiedTr(false), 2000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-brand-400" />
        Oluşturulan Promptlar
      </h2>

      {/* English Prompt */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">İngilizce (Midjourney/Stable Diffusion)</label>
          <Button 
            variant="outline" 
            onClick={() => handleCopy(prompts.en, true)}
            className="!py-1 !px-2 text-xs h-8"
          >
            {copiedEn ? <><Check className="w-3 h-3 mr-1"/> Kopyalandı</> : <><Copy className="w-3 h-3 mr-1"/> Kopyala</>}
          </Button>
        </div>
        <div className="p-4 bg-black/40 rounded-xl border border-slate-800 text-slate-200 font-mono text-sm leading-relaxed break-words">
          {prompts.en}
        </div>
      </div>

      <div className="h-px bg-slate-800 w-full" />

      {/* Turkish Prompt */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Türkçe</label>
          <Button 
            variant="outline" 
            onClick={() => handleCopy(prompts.tr, false)}
            className="!py-1 !px-2 text-xs h-8"
          >
            {copiedTr ? <><Check className="w-3 h-3 mr-1"/> Kopyalandı</> : <><Copy className="w-3 h-3 mr-1"/> Kopyala</>}
          </Button>
        </div>
        <div className="p-4 bg-black/40 rounded-xl border border-slate-800 text-slate-200 font-mono text-sm leading-relaxed break-words">
          {prompts.tr}
        </div>
      </div>
    </div>
  );
};