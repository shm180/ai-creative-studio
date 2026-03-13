import React, { useState } from 'react';
import { ImageStyle, GeneratedImage } from '../types';
import { generateImage, checkApiKeySelection, openKeySelection } from '../services/geminiService';
import { Download, Loader2, AlertCircle, Wand2, Sparkles, Layout } from 'lucide-react';

const BlogGenerator: React.FC = () => {
  const [style, setStyle] = useState<ImageStyle>(ImageStyle.MODERN);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!title.trim()) {
      setError("Please enter a blog title to continue.");
      return;
    }

    const hasKey = await checkApiKeySelection();
    if (!hasKey) {
      await openKeySelection();
    }

    setError(null);
    setIsGenerating(true);
    setImages([]);

    try {
      const basePrompt = `Create a high-end, professional corporate tech blog banner. Style: ${style}.
      
      LAYOUT COMPOSITION (CRITICAL):
      - Place the main title text "${title}" prominently on the LEFT side of the image.
      - Place a modern corporate tech illustration (the "icon") on the RIGHT side of the image.
      - The illustration should specifically represent the following theme: "${title}". ${description ? `Context: ${description}` : ""}
      
      DESIGN SPECIFICATIONS:
      - Style: Flat vector illustration 2.0, clean minimalistic vector art, subtle modern design elements.
      - Background: A very light, clean horizontal gradient background (almost white to very pale blue).
      - Visual Feel: Professional corporate branding, high resolution, no clutter.
      - NO SHADOWS: Ensure the text and flat elements have NO shadows or drop-shadow effects.
      - Color Palette: Primary Blue shades, secondary Light Teal gradients, and neutral Dark Gray for elements.
      
      MANDATORY TEXT: "${title}"
      STRICT TEXT REQUIREMENT: ONLY the text "${title}" should appear. Use a professional bold Sans-Serif font.`;

      // 1. Generate the Large Banner (1200x268) first
      const bannerUrl = await generateImage(
        `${basePrompt} FORMAT: Ultra-wide cinematic banner layout (approx 1200x268).`, 
        undefined, 
        { aspectRatio: '16:9' }
      );

      // 2. Generate the Thumbnail (550x283) using the first image as a reference to keep the icon the same
      const bannerBase64 = bannerUrl.split(',')[1];
      const thumbUrl = await generateImage(
        `Create a standard wide thumbnail version (approx 550x283). MAINTAIN THE EXACT SAME ICON AND ILLUSTRATION FROM THE REFERENCE IMAGE. The visual character and 'icon' element must be identical.`,
        undefined,
        { aspectRatio: '16:9' },
        { data: bannerBase64, mimeType: 'image/png' }
      );

      setImages([
        { url: bannerUrl, width: 1200, height: 268, filename: 'blog-banner-1200x268.png' },
        { url: thumbUrl, width: 550, height: 283, filename: 'blog-thumbnail-550x283.png' }
      ]);
    } catch (err: any) {
      setError(err.message || "Something went wrong while generating. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 sm:text-5xl tracking-tight">
          Consistent <span className="text-indigo-600">Assets</span>
        </h2>
        <p className="text-slate-400 text-lg font-medium max-w-2xl mx-auto">
          Generate two different sized images for your blog while keeping the visual identity and icon perfectly synchronized.
        </p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-100 overflow-hidden">
        <div className="p-8 sm:p-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Visual Style
              </label>
              <select 
                value={style}
                onChange={(e) => setStyle(e.target.value as ImageStyle)}
                className="w-full h-14 px-4 rounded-2xl border border-slate-100 bg-slate-50/20 focus:bg-white focus:border-indigo-500 transition-all outline-none font-medium appearance-none cursor-pointer shadow-sm"
              >
                {Object.values(ImageStyle).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                Blog Title
              </label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The AI Revolution"
                className="w-full h-14 px-5 rounded-2xl border border-slate-100 bg-slate-50/20 focus:bg-white focus:border-indigo-500 transition-all outline-none font-medium shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
              Creative Description
            </label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the context for the icon (e.g., neural networks, data graphs, or lightbulbs)..."
              className="w-full h-32 p-5 rounded-2xl border border-slate-100 bg-slate-50/20 focus:bg-white focus:border-indigo-500 transition-all outline-none font-medium resize-none shadow-sm"
            />
          </div>

          <div className="pt-2">
            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-semibold">{error}</p>
              </div>
            )}
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`
                w-full h-16 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all text-xl
                ${isGenerating 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' 
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-xl shadow-indigo-100'}
              `}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Generating Pair...
                </>
              ) : (
                <>
                  <Wand2 className="w-6 h-6" />
                  Generate Asset Set
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {images.length > 0 && (
        <div className="space-y-16 py-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex items-center gap-3 justify-center">
            <Layout className="w-6 h-6 text-indigo-500" />
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Your Assets</h3>
          </div>

          <div className="grid grid-cols-1 gap-12">
            {images.map((img, idx) => (
              <div key={idx} className="bg-white p-6 sm:p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100 space-y-6">
                <div className="flex items-center justify-between px-2">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                      {idx === 0 ? 'Blog Header' : 'Social Thumbnail'}
                    </p>
                    <h4 className="text-lg font-bold text-slate-700">{img.width} × {img.height} px</h4>
                  </div>
                  <button 
                    onClick={() => downloadImage(img.url, img.filename)}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-slate-200"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
                <div className="relative group overflow-hidden rounded-2xl border border-slate-50 bg-slate-50">
                  <img src={img.url} alt={`Generated asset ${idx}`} className="w-full h-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogGenerator;