
import React, { useState } from 'react';
import { AspectRatio, ImageSize } from '../types';
import { generateImage, checkApiKeySelection, openKeySelection } from '../services/geminiService';
import { Loader2, Download, Wand2, Info } from 'lucide-react';

const ProImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [size, setSize] = useState<ImageSize>('1K');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const hasKey = await checkApiKeySelection();
    if (!hasKey) {
      await openKeySelection();
      // Assume success and proceed as per instructions
    }

    setIsGenerating(true);
    setError(null);

    try {
      const url = await generateImage(prompt, 'gemini-3-pro-image-preview', {
        aspectRatio: ratio,
        imageSize: size,
      });
      setGeneratedUrl(url);
    } catch (err: any) {
      setError(err.message || "Failed to generate pro image.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Pro Image Generator</h2>
        <p className="text-slate-500">High-fidelity generations using Gemini 3 Pro with custom ratios and sizes.</p>
      </div>

      <div className="bg-white p-6 lg:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city with floating gardens, cinematic lighting, ultra-detailed..."
              className="w-full h-32 rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Aspect Ratio</label>
              <div className="grid grid-cols-4 gap-2">
                {['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRatio(r as AspectRatio)}
                    className={`
                      py-2 text-xs font-semibold rounded-lg border transition-all
                      ${ratio === r ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-200'}
                    `}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Image Quality (Size)</label>
              <div className="grid grid-cols-3 gap-2">
                {['1K', '2K', '4K'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s as ImageSize)}
                    className={`
                      py-2 text-sm font-semibold rounded-lg border transition-all
                      ${size === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-200'}
                    `}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                <Info className="w-3 h-3" />
                Higher sizes take longer to process.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`
            w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
            ${isGenerating 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'}
          `}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Pro Image...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              Generate Pro Image
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          {error}
        </div>
      )}

      {generatedUrl && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-slate-100">
            <img src={generatedUrl} alt="Generated Pro" className="w-full h-auto" />
          </div>
          <button
            onClick={() => {
              const link = document.createElement('a');
              link.href = generatedUrl;
              link.download = `pro-image-${size}-${ratio}.png`;
              link.click();
            }}
            className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-5 h-5" />
            Download High Res Image
          </button>
        </div>
      )}
    </div>
  );
};

export default ProImageGenerator;
