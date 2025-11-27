import React, { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, Sparkles, AlertCircle, RefreshCcw, Wand2, Layers, Aperture } from 'lucide-react';
import { analyzeImage } from './services/geminiService';
import { AnalysisResult, TagSelection, GeneratedPrompts } from './types';
import { Button } from './components/Button';
import { AnalysisViewer } from './components/AnalysisViewer';
import { PromptDisplay } from './components/PromptDisplay';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [tagSelection, setTagSelection] = useState<TagSelection>({});
  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompts | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Lütfen geçerli bir resim dosyası yükleyin.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Dosya boyutu 5MB'dan küçük olmalıdır.");
        return;
      }

      setError(null);
      setImageFile(file);
      setAnalysisResult(null);
      setGeneratedPrompts(null);
      setTagSelection({});

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile || !imagePreview) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const base64Data = imagePreview.split(',')[1];
      const result = await analyzeImage(base64Data, imageFile.type);
      setAnalysisResult(result);
      
      // Auto-select all tags initially
      const initialSelection: TagSelection = {};
      result.categories.forEach(cat => {
        initialSelection[cat.id] = cat.items.map(item => item.id);
      });
      setTagSelection(initialSelection);

      // Scroll to analysis section
      setTimeout(() => {
        document.getElementById('analysis-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError("Görsel analiz edilirken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleTag = useCallback((categoryId: string, tagId: string) => {
    setTagSelection(prev => {
      const catSelection = prev[categoryId] || [];
      const newCatSelection = catSelection.includes(tagId)
        ? catSelection.filter(id => id !== tagId)
        : [...catSelection, tagId];
      return { ...prev, [categoryId]: newCatSelection };
    });
  }, []);

  const handleSelectAll = useCallback((categoryId: string) => {
    if (!analysisResult) return;
    const category = analysisResult.categories.find(c => c.id === categoryId);
    if (category) {
      setTagSelection(prev => ({
        ...prev,
        [categoryId]: category.items.map(i => i.id)
      }));
    }
  }, [analysisResult]);

  const handleDeselectAll = useCallback((categoryId: string) => {
    setTagSelection(prev => ({
      ...prev,
      [categoryId]: []
    }));
  }, []);

  const handleGeneratePrompt = () => {
    if (!analysisResult) return;

    // Logical order for constructing a professional prompt
    const categoryOrder: Record<string, number> = {
        'subject': 1,
        'facial_features': 2,
        'hair': 3,
        'apparel': 4,
        'pose': 5,
        'environment': 6,
        'composition': 7, // Depth/Angle
        'lighting': 8,
        'artistic_style': 9,
        'colors': 10,
        'technical': 11
    };

    const getOrder = (id: string) => categoryOrder[id] || 100;

    const selectedEn: string[] = [];
    const selectedTr: string[] = [];
    let faceTagsSelectedCount = 0;

    // Sort categories for prompt construction
    const sortedCats = [...analysisResult.categories].sort((a, b) => getOrder(a.id) - getOrder(b.id));

    sortedCats.forEach(cat => {
        const selectedIds = tagSelection[cat.id] || [];
        
        // Track if user selected face-specific details
        // We count it as a "face selection" if they picked specific facial features or hair
        if (['facial_features', 'hair'].includes(cat.id)) {
            faceTagsSelectedCount += selectedIds.length;
        }

        cat.items.forEach(item => {
            if (selectedIds.includes(item.id)) {
                selectedEn.push(item.en);
                selectedTr.push(item.tr);
            }
        });
    });

    let promptEn = selectedEn.join(", ");
    let promptTr = selectedTr.join(", ");

    // CRITICAL REQUIREMENT: If face exists but NO face tags are selected
    if (analysisResult.hasFace && faceTagsSelectedCount === 0) {
        const enSuffix = "maintain consistency of the reference face";
        const trSuffix = "referans yüzün karakter tutarlılığını koru";
        
        // Add to prompt
        promptEn += promptEn ? `, ${enSuffix}` : enSuffix;
        promptTr += promptTr ? `, ${trSuffix}` : trSuffix;
    }

    // Professional Suffixes if not present and no technical tags selected
    if (promptEn && !promptEn.includes("--v")) {
        const hasTech = sortedCats.find(c => c.id === 'technical');
        const techSelected = hasTech && (tagSelection[hasTech.id]?.length || 0) > 0;

        if (!techSelected) {
             promptEn += ", high quality, highly detailed, 8k resolution, masterpiece";
             promptTr += ", yüksek kalite, çok detaylı, 8k çözünürlük, şaheser";
        }
    }

    setGeneratedPrompts({
        en: promptEn,
        tr: promptTr
    });

    // Scroll to results
    setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setAnalysisResult(null);
    setGeneratedPrompts(null);
    setTagSelection({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-brand-500/30 font-sans">
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-[#020617] -z-10" />
        
        {/* Header */}
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50 shadow-2xl shadow-black/20">
            <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-tr from-brand-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/25 ring-1 ring-white/10">
                        <Layers className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 block leading-tight">ImgCopy</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">AI Prompt Studio</span>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-6">
                    <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-800 text-slate-400">
                        <Sparkles className="w-3 h-3 text-brand-400" />
                        <span>Gemini 2.5 Flash</span>
                    </div>
                </div>
            </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-10 space-y-16">
            
            {/* Top Section: Upload & Preview */}
            <section className="grid lg:grid-cols-2 gap-12 items-center">
                
                {/* Upload Area */}
                <div className="space-y-6 animate-in slide-in-from-left-8 duration-700 fade-in">
                    <div 
                        className={`
                            group relative aspect-[4/3] rounded-3xl transition-all duration-300 flex flex-col items-center justify-center overflow-hidden border-2 border-dashed
                            ${imagePreview 
                                ? 'border-slate-800 bg-slate-900/50 shadow-2xl' 
                                : 'border-slate-700 hover:border-brand-500 hover:bg-slate-900/30 bg-slate-900/10 cursor-pointer'
                            }
                        `}
                        onClick={() => !imagePreview && fileInputRef.current?.click()}
                    >
                         {imagePreview ? (
                             <>
                                <img 
                                    src={imagePreview} 
                                    alt="Preview" 
                                    className="w-full h-full object-contain z-10 p-2" 
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20 flex items-end justify-center pb-6">
                                     <span className="text-white font-medium text-sm">Görseli Değiştir</span>
                                </div>
                             </>
                         ) : (
                             <div className="space-y-6 text-center p-8 pointer-events-none">
                                 <div className="w-20 h-20 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto text-slate-500 group-hover:scale-110 group-hover:text-brand-400 group-hover:bg-slate-800 transition-all duration-300 shadow-xl">
                                     <Upload className="w-10 h-10" />
                                 </div>
                                 <div className="space-y-2">
                                     <p className="text-xl font-semibold text-slate-200">Görsel Yükle</p>
                                     <p className="text-sm text-slate-500 max-w-xs mx-auto">PNG, JPG veya WebP formatında, maksimum 5MB</p>
                                 </div>
                             </div>
                         )}
                         
                         {/* Hidden Input */}
                         <input 
                            type="file" 
                            ref={fileInputRef}
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                         />

                         {imagePreview && (
                             <div className="absolute top-4 right-4 z-30">
                                 <button 
                                    onClick={(e) => { e.stopPropagation(); handleReset(); }}
                                    className="p-2.5 bg-slate-950/80 hover:bg-red-500/90 rounded-xl text-white backdrop-blur-md transition-all shadow-lg border border-white/10"
                                 >
                                     <RefreshCcw className="w-5 h-5" />
                                 </button>
                             </div>
                         )}
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}
                </div>

                {/* Actions Panel */}
                <div className="space-y-8 animate-in slide-in-from-right-8 duration-700 fade-in delay-100">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold uppercase tracking-wider">
                            <Aperture className="w-3 h-3" />
                            <span>Profesyonel Analiz</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                            Görseli <span className="text-brand-400">Prompt</span>'a Dönüştür
                        </h1>
                        <p className="text-lg text-slate-400 leading-relaxed max-w-lg">
                            Yapay zeka görselinizdeki en ince detayları (ışık, doku, kompozisyon, derinlik) analiz eder ve profesyonel promptlar oluşturur.
                        </p>
                    </div>

                    <div className="pt-4">
                        <Button 
                            onClick={handleAnalyze} 
                            disabled={!imageFile}
                            isLoading={isAnalyzing}
                            className="w-full md:w-auto px-8 py-4 text-lg rounded-xl shadow-xl shadow-brand-500/10"
                            icon={<Sparkles className="w-5 h-5" />}
                        >
                            {isAnalyzing ? 'Kapsamlı Analiz Yapılıyor...' : 'Görseli Analiz Et'}
                        </Button>
                        
                        {!imageFile && (
                            <p className="mt-4 text-slate-600 text-sm flex items-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                <span>Başlamak için sol taraftan bir görsel seçin</span>
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Analysis Results Section */}
            {analysisResult && (
                <section id="analysis-section" className="border-t border-white/5 pt-12 space-y-10">
                     <AnalysisViewer 
                        result={analysisResult}
                        selection={tagSelection}
                        onToggleTag={handleToggleTag}
                        onSelectAll={handleSelectAll}
                        onDeselectAll={handleDeselectAll}
                     />

                     <div className="flex justify-center pt-8 pb-4">
                        <Button 
                            onClick={handleGeneratePrompt}
                            className="px-16 py-4 text-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-xl shadow-emerald-900/20 rounded-2xl transition-transform hover:scale-105"
                            icon={<Wand2 className="w-6 h-6" />}
                        >
                            Prompt Oluştur
                        </Button>
                     </div>
                </section>
            )}

            {/* Final Output Section */}
            {generatedPrompts && (
                <section id="results" className="border-t border-white/5 pt-12 pb-20">
                    <PromptDisplay prompts={generatedPrompts} />
                </section>
            )}

        </main>
    </div>
  );
};

export default App;