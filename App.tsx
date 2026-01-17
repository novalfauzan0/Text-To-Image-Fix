import React, { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ImageGenerator } from './components/ImageGenerator';
import { VideoGenerator } from './components/VideoGenerator';
import { AppMode } from './types';

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  const renderContent = () => {
    switch (mode) {
      case AppMode.IMAGE_GEN:
        return <ImageGenerator onBack={() => setMode(AppMode.HOME)} />;
      case AppMode.VIDEO_GEN:
        return <VideoGenerator onBack={() => setMode(AppMode.HOME)} />;
      case AppMode.HOME:
      default:
        return <HomeScreen onSelectMode={(m) => setMode(m === 'image' ? AppMode.IMAGE_GEN : AppMode.VIDEO_GEN)} />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Navigation Bar / Header Area */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center px-6 z-50">
        <div 
          className="font-bold text-xl text-slate-900 cursor-pointer flex items-center gap-2"
          onClick={() => setMode(AppMode.HOME)}
        >
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-serif">G</div>
          GenStudio
        </div>
      </nav>
      
      {/* Main Content Area */}
      <main className="pt-16">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;