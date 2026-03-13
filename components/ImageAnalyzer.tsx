
import React, { useState, useRef } from 'react';
import { analyzeImage, checkApiKeySelection, openKeySelection } from '../services/geminiService';
import { Upload, Search, Loader2, FileText, Image as ImageIcon } from 'lucide-react';

const ImageAnalyzer: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Analyze this image in detail. Identify objects, colors, and the overall mood.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setSelectedImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    const hasKey = await checkApiKeySelection();
    if (!hasKey) {
      await openKeySelection();
    }

    setIsAnalyzing(true);
    setAnalysis(null);

    try {
      const mimeType = selectedImage.split(';')[0].split(':')[1];
      const base64 = selectedImage.split(',')[1];
      const result = await analyzeImage(prompt, base64, mimeType);
      setAnalysis(result || "No analysis generated.");
    } catch (err) {
      setAnalysis("Error analyzing image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Image Analyzer</h2>
        <p className="text-slate-500">Understand your images with advanced AI vision logic.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 cursor-pointer transition-all
              ${selectedImage ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-300 text-slate-400 hover:text-indigo-500'}
            `}
          >
            {selectedImage ? (
              <img src={selectedImage} alt="To analyze" className="w-full h-full object-contain rounded-lg" />
            ) : (
              <div className="text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Click to upload image</p>
                <p className="text-xs opacity-60">JPG, PNG, WebP supported</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFileChange} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Analysis Prompt</label>
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border-slate-300 text-sm"
              placeholder="What would you like to know about this image?"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !selectedImage}
            className={`
              w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
              ${isAnalyzing || !selectedImage
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'}
            `}
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            {isAnalyzing ? 'Analyzing...' : 'Analyze Image'}
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-y-auto max-h-[600px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold">Analysis Results</h3>
          </div>
          
          {analysis ? (
            <div className="prose prose-slate text-sm leading-relaxed whitespace-pre-wrap">
              {analysis}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-sm text-center">
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-10 h-10 animate-spin mb-4" />
                  <p>Consulting Gemini 3 Pro Vision...</p>
                </>
              ) : (
                <>
                  <ImageIcon className="w-12 h-12 opacity-20 mb-4" />
                  <p>Results will appear here after analysis</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;
