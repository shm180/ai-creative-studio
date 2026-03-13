
import React, { useState, useRef } from 'react';
import { editImage, checkApiKeySelection, openKeySelection } from '../services/geminiService';
import { Upload, Edit2, Loader2, Download, RefreshCcw, Wand } from 'lucide-react';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setOriginalImage(ev.target?.result as string);
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt.trim()) return;

    const hasKey = await checkApiKeySelection();
    if (!hasKey) {
      await openKeySelection();
    }

    setIsEditing(true);

    try {
      const mimeType = originalImage.split(';')[0].split(':')[1];
      const base64 = originalImage.split(',')[1];
      const result = await editImage(prompt, base64, mimeType);
      if (result) {
        setEditedImage(result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">AI Image Editor</h2>
        <p className="text-slate-500">Edit your photos using natural language commands.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Upload className="w-5 h-5" />
              1. Upload Original
            </h3>
            {originalImage ? (
              <div className="relative group aspect-square rounded-xl overflow-hidden border border-slate-100">
                <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setOriginalImage(null)}
                  className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <RefreshCcw className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-square border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:border-indigo-300 hover:text-indigo-500 transition-all"
              >
                <Upload className="w-10 h-10 mb-2 opacity-40" />
                <span className="text-sm">Click to upload photo</span>
                <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFileChange} />
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Edit2 className="w-5 h-5" />
              2. Describe Changes
            </h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 'Add a retro 80s filter' or 'Make the grass purple' or 'Add a cat sitting on the chair'"
              className="w-full h-32 rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
            />
            <button
              onClick={handleEdit}
              disabled={isEditing || !originalImage || !prompt.trim()}
              className={`
                w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
                ${isEditing || !originalImage || !prompt.trim()
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'}
              `}
            >
              {isEditing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand className="w-5 h-5" />}
              {isEditing ? 'Processing Edit...' : 'Apply AI Edit'}
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full min-h-[400px]">
          <h3 className="font-bold flex items-center gap-2 mb-6">
            <Loader2 className={`w-5 h-5 text-indigo-600 ${isEditing ? 'animate-spin' : 'opacity-0'}`} />
            Edited Result
          </h3>
          
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex-1 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
              {editedImage ? (
                <img src={editedImage} alt="Edited result" className="w-full h-full object-contain" />
              ) : (
                <div className="text-center text-slate-300">
                  <Wand className="w-16 h-16 mx-auto mb-4 opacity-10" />
                  <p className="text-sm px-8">Upload an image and provide a prompt to see the result</p>
                </div>
              )}
            </div>

            {editedImage && (
              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = editedImage;
                  link.download = 'ai-edited-image.png';
                  link.click();
                }}
                className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-5 h-5" />
                Download Edited Image
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
