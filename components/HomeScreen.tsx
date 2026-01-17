import React from 'react';
import { Card } from './UI';

export const HomeScreen: React.FC<{ onSelectMode: (mode: 'image' | 'video') => void }> = ({ onSelectMode }) => {
  return (
    <div className="max-w-2xl mx-auto pt-20 px-6 animate-fade-in pb-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-3 tracking-tight">GenStudio AI</h1>
        <p className="text-slate-500 text-lg">Create stunning visuals and cinematic videos with the power of Imagen 3 and Veo.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card onClick={() => onSelectMode('image')} className="group relative overflow-hidden !p-0 aspect-[2/1] border-0 ring-1 ring-slate-200">
           <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-90 transition-opacity group-hover:opacity-100" />
           <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
             <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
             </div>
             <h2 className="text-2xl font-bold mb-1">Text to Image</h2>
             <p className="text-indigo-100">Generate high-fidelity images with strict reference control.</p>
           </div>
           {/* Decorative circles */}
           <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        </Card>

        <Card onClick={() => onSelectMode('video')} className="group relative overflow-hidden !p-0 aspect-[2/1] border-0 ring-1 ring-slate-200">
           <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-black opacity-90 transition-opacity group-hover:opacity-100" />
           <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
             <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
             </div>
             <h2 className="text-2xl font-bold mb-1">Text to Video</h2>
             <p className="text-slate-300">Create cinematic videos with Veo and storyboard mode.</p>
           </div>
           <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl" />
        </Card>
      </div>
    </div>
  );
};