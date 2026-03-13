
import React, { useState, useRef } from 'react';
import { generateVeoVideo, checkApiKeySelection, openKeySelection } from '../services/geminiService';
import { Loader2, Film, Upload, Play, Download, X, AlertCircle } from 'lucide-react';

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<'16:9' | '9:16'>('16:9');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setSelectedImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedImage) return;

    const hasKey = await checkApiKeySelection();
    if (!hasKey) {
      await openKeySelection();
    }

    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    setStatus('Initializing Veo generation...');

    try {
      const mimeType = selectedImage ? selectedImage.split(';')[0].split(':')[1] : undefined;
      const base64 = selectedImage ? selectedImage.split(',')[1] : undefined;
      
      const statusUpdates = [
        'Connecting to Veo models...',
        'Analyzing scene composition...',
        'Synthesizing frames...',
        'Optimizing motion vectors...',
        'Finalizing render...',
      ];

      let i = 0;
      const interval = setInterval(() => {
        if (i < statusUpdates.length) {
          setStatus(statusUpdates[i]);
          i++;
        }
      }, 15000);

      const url = await generateVeoVideo(prompt, base64, mimeType, ratio);
      clearInterval(interval);
      setVideoUrl(url);
    } catch (err: any) {
      if (err.message.includes("not found")) {
        setError("API Key error. Resetting selection...");
        await openKeySelection();
      } else {
        setError(err.message || "Video generation failed.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Veo Video Animator</h2>
        <p className="text-slate-500">Transform your ideas and photos into cinematic short videos.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Prompt (Optional if image provided)</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A golden eagle soaring over snow-capped mountains at sunset..."
                className="w-full h-24 rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Starting Image (Optional)</label>
              {selectedImage ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200">
                  <img src={selectedImage} alt="Start frame" className="w-full h-auto" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-8 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center gap-2 text-slate-400 hover:border-indigo-300 hover:text-indigo-400 transition-all"
                >
                  <Upload className="w-8 h-8" />
                  <span className="text-sm">Upload starting photo</span>
                  <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFileChange} />
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Aspect Ratio</label>
              <div className="flex gap-2">
                {['16:9', '9:16'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRatio(r as any)}
                    className={`
                      flex-1 py-2 text-sm font-semibold rounded-lg border transition-all
                      ${ratio === r ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}
                    `}
                  >
                    {r === '16:9' ? 'Landscape (16:9)' : 'Portrait (9:16)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`
              w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
              ${isGenerating 
                ? 'bg-indigo-100 text-indigo-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'}
            `}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Film className="w-5 h-5" />
                Generate Video
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {isGenerating ? (
            <div className="flex-1 bg-slate-100 rounded-2xl flex flex-col items-center justify-center p-8 text-center space-y-4">
              <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
              <div className="space-y-2">
                <p className="font-bold text-slate-800">{status}</p>
                <p className="text-xs text-slate-500">Video generation typically takes 1-3 minutes. Please stay on this page.</p>
              </div>
              <div className="w-full max-w-xs bg-slate-200 h-1 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full animate-[progress_30s_ease-in-out_infinite]" style={{width: '60%'}}></div>
              </div>
            </div>
          ) : videoUrl ? (
            <div className="flex-1 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
              <video 
                src={videoUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full rounded-xl shadow-lg aspect-video bg-black"
              />
              <a
                href={videoUrl}
                download="ai-video-generation.mp4"
                className="flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold transition-all"
              >
                <Download className="w-5 h-5" />
                Download MP4
              </a>
            </div>
          ) : (
            <div className="flex-1 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <Play className="w-16 h-16 mb-4 opacity-20" />
              <p>Generated video will appear here</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-bold">Generation Failed</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;
