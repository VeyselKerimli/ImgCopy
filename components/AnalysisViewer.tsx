import React from 'react';
import { AnalysisResult, TagSelection } from '../types';
import { Check, Info, Palette, Camera, User, Sun, Box, Layers, Scissors, Move3d, ScanFace, Frame, Shirt } from 'lucide-react';

interface AnalysisViewerProps {
  result: AnalysisResult;
  selection: TagSelection;
  onToggleTag: (categoryId: string, tagId: string) => void;
  onSelectAll: (categoryId: string) => void;
  onDeselectAll: (categoryId: string) => void;
}

// Helper to map IDs to Icons
const getIcon = (id: string) => {
    switch(id) {
        case 'subject': return <User className="w-5 h-5" />;
        case 'facial_features': return <ScanFace className="w-5 h-5" />;
        case 'hair': return <Scissors className="w-5 h-5" />;
        case 'apparel': return <Shirt className="w-5 h-5" />; 
        case 'environment': return <Box className="w-5 h-5" />;
        case 'lighting': return <Sun className="w-5 h-5" />;
        case 'artistic_style': 
        case 'style': return <Palette className="w-5 h-5" />;
        case 'pose': return <Move3d className="w-5 h-5" />;
        case 'composition': return <Frame className="w-5 h-5" />;
        case 'technical': return <Camera className="w-5 h-5" />;
        default: return <Layers className="w-5 h-5" />;
    }
};

export const AnalysisViewer: React.FC<AnalysisViewerProps> = ({ 
  result, 
  selection, 
  onToggleTag,
  onSelectAll,
  onDeselectAll
}) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <span className="bg-gradient-to-br from-brand-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-brand-500/20 text-white">
                <Layers className="w-6 h-6" />
            </span>
            Kapsamlı Analiz Sonuçları
            </h2>
            <p className="text-slate-400 mt-2 text-sm ml-1">
                Yapay zeka tarafından tespit edilen tüm detaylar aşağıdadır. İstemediklerinizi çıkarabilirsiniz.
            </p>
        </div>
        
        {result.hasFace && (
            <div className="bg-orange-500/10 border border-orange-500/20 px-4 py-3 rounded-xl flex items-center gap-3 max-w-md">
            <div className="bg-orange-500/20 p-2 rounded-lg">
                <User className="w-4 h-4 text-orange-400" />
            </div>
            <div>
                <h4 className="font-bold text-orange-200 text-xs uppercase tracking-wider">Yüz Algılandı</h4>
                <p className="text-[11px] text-orange-200/60 leading-tight">
                Hiçbir yüz detayı (göz, saç vb.) seçilmezse, "referans yüzün karakter tutarlılığını koru" komutu otomatik eklenecektir.
                </p>
            </div>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {result.categories.map((category) => (
          <div key={category.id} className="group bg-slate-900/40 border border-white/5 hover:border-white/10 rounded-2xl p-5 transition-all duration-300 hover:bg-slate-900/60 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2.5">
                  <span className="text-brand-400 bg-brand-500/10 p-1.5 rounded-lg group-hover:bg-brand-500/20 transition-colors">
                      {getIcon(category.id)}
                  </span>
                  <h3 className="font-semibold text-lg text-slate-200">{category.nameTr}</h3>
              </div>
              <div className="flex gap-2 text-[10px] font-medium uppercase tracking-wider opacity-60 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => onSelectAll(category.id)}
                  className="text-slate-400 hover:text-white transition-colors py-1 px-2 hover:bg-white/5 rounded"
                >
                  Tümü
                </button>
                <button 
                  onClick={() => onDeselectAll(category.id)}
                  className="text-slate-400 hover:text-white transition-colors py-1 px-2 hover:bg-white/5 rounded"
                >
                  Hiçbiri
                </button>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 content-start">
              {category.items.map((tag) => {
                const isSelected = selection[category.id]?.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => onToggleTag(category.id, tag.id)}
                    className={`
                      relative px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border flex items-center gap-1.5 text-left
                      ${isSelected 
                        ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-900/40 translate-y-[-1px]' 
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800 hover:border-slate-600 hover:text-slate-200'
                      }
                    `}
                    title={tag.en} // Native tooltip fallback
                  >
                     {isSelected && <Check className="w-3 h-3 flex-shrink-0" />}
                     <span className="truncate max-w-[150px]">{tag.tr}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};