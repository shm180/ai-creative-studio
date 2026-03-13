import React, { useState } from 'react';
import BlogGenerator from './components/BlogGenerator';
import ProImageGenerator from './components/ProImageGenerator';
import VideoGenerator from './components/VideoGenerator';
import ImageAnalyzer from './components/ImageAnalyzer';
import ImageEditor from './components/ImageEditor';
import { Sparkles, Image, Zap, Film, Search, Edit3 } from 'lucide-react';

type Tab = 'blog' | 'pro' | 'video' | 'analyzer' | 'editor';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('blog');

  const tabs = [
    { id: 'blog', label: 'Blog Assets', icon: Image },
    { id: 'pro', label: 'Pro Gen', icon: Zap },
    { id: 'video', label: 'Video', icon: Film },
    { id: 'analyzer', label: 'Analyzer', icon: Search },
    { id: 'editor', label: 'Editor', icon: Edit3 },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'blog': return <BlogGenerator />;
      case 'pro': return <ProImageGenerator />;
      case 'video': return <VideoGenerator />;
      case 'analyzer': return <ImageAnalyzer />;
      case 'editor': return <ImageEditor />;
      default: return <BlogGenerator />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900 selection:bg-indigo-100 selection:text-indigo-700">
      <header className="h-20 bg-white/40 backdrop-blur-xl border-b border-slate-100 flex items-center justify-between px-6 lg:px-12 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            BlogBanner <span className="text-indigo-600">AI</span>
          </h1>
        </div>
        
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/50 p-1 rounded-2xl border border-slate-100">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all
                ${activeTab === tab.id 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}
              `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          Gemini Powered
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden flex overflow-x-auto gap-2 p-4 sticky top-20 bg-[#fafafa]/80 backdrop-blur-md z-40 border-b border-slate-100 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`
              flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all border
              ${activeTab === tab.id 
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' 
                : 'bg-white text-slate-600 border-slate-200'}
            `}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <main className="max-w-6xl mx-auto py-12 px-6">
        <div className="animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>

      <footer className="py-12 text-center border-t border-slate-50 bg-white/20">
        <p className="text-slate-400 text-xs font-semibold tracking-wide uppercase">
          &copy; {new Date().getFullYear()} Asset Studio • World-Class Creative Tools
        </p>
      </footer>
    </div>
  );
};

export default App;