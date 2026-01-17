import React, { useState } from 'react';
import { Button, Card, FileUpload, Input, Select, TextArea, Toggle } from './UI';
import { AspectRatio, Character, ImageQuality, ImageSettings, ImageStyle } from '../types';
import { enhancePrompt, generateImage } from '../services/genAIService';

export const ImageGenerator: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [settings, setSettings] = useState<ImageSettings>({
    prompt: '',
    style: ImageStyle.REALISTIC,
    aspectRatio: AspectRatio.SQUARE,
    quality: ImageQuality.STANDARD,
    strictMode: false,
    activeCharacters: [],
    referenceImage: null,
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Character state helper
  const [newCharName, setNewCharName] = useState('');
  const [newCharDesc, setNewCharDesc] = useState('');
  const [newCharRef, setNewCharRef] = useState<File | null>(null);

  const handleGenerate = async () => {
    if (!settings.prompt) return;
    setIsGenerating(true);
    setError(null);
    try {
      const img = await generateImage(settings);
      setResultImage(img);
    } catch (e) {
      setError("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnhance = async () => {
    if (!settings.prompt) return;
    const improved = await enhancePrompt(settings.prompt);
    setSettings(s => ({ ...s, prompt: improved }));
  };

  const addCharacter = () => {
    if (!newCharName || !newCharDesc) return;
    const newChar: Character = {
      id: Date.now().toString(),
      name: newCharName,
      description: newCharDesc,
      referenceImage: newCharRef
    };
    setSettings(s => ({ ...s, activeCharacters: [...s.activeCharacters, newChar] }));
    setNewCharName('');
    setNewCharDesc('');
    setNewCharRef(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={onBack} className="!px-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Button>
        <h1 className="text-2xl font-bold text-slate-900">Text to Image (Imagen)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="space-y-6">
            <TextArea 
              label="Prompt" 
              placeholder="Describe your image..." 
              value={settings.prompt}
              onChange={e => setSettings({...settings, prompt: e.target.value})}
            />
            <div className="flex justify-end -mt-4">
              <button onClick={handleEnhance} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                ✨ AI Enhance
              </button>
            </div>

            <FileUpload 
              label="Reference Image (Optional)" 
              selectedFile={settings.referenceImage}
              onFileSelect={f => setSettings({...settings, referenceImage: f})}
            />
            
            <Toggle 
              label="Strict Mode" 
              checked={settings.strictMode} 
              onChange={c => setSettings({...settings, strictMode: c})}
            />
            <p className="text-xs text-slate-500 -mt-2">Forces 100% adherence to reference image identity.</p>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-semibold text-slate-800">Settings</h3>
            <Select 
              label="Style" 
              options={Object.values(ImageStyle)} 
              value={settings.style} 
              onChange={e => setSettings({...settings, style: e.target.value as ImageStyle})} 
            />
            <Select 
              label="Aspect Ratio" 
              options={Object.values(AspectRatio)} 
              value={settings.aspectRatio} 
              onChange={e => setSettings({...settings, aspectRatio: e.target.value as AspectRatio})} 
            />
            <Select 
              label="Quality" 
              options={Object.values(ImageQuality)} 
              value={settings.quality} 
              onChange={e => setSettings({...settings, quality: e.target.value as ImageQuality})} 
            />
          </Card>

          <Card className="space-y-4">
             <h3 className="font-semibold text-slate-800">Characters</h3>
             {settings.activeCharacters.map(char => (
               <div key={char.id} className="bg-slate-50 p-3 rounded-xl flex justify-between items-center text-sm">
                  <span className="font-medium text-slate-700">{char.name}</span>
                  <button onClick={() => setSettings(s => ({...s, activeCharacters: s.activeCharacters.filter(c => c.id !== char.id)}))} className="text-red-500 hover:text-red-700">✕</button>
               </div>
             ))}
             <div className="space-y-3 pt-2 border-t border-slate-100">
               <Input placeholder="Name" value={newCharName} onChange={e => setNewCharName(e.target.value)} />
               <Input placeholder="Description (Age, Hair, etc)" value={newCharDesc} onChange={e => setNewCharDesc(e.target.value)} />
               <FileUpload label="Char Ref" selectedFile={newCharRef} onFileSelect={setNewCharRef} />
               <Button variant="tonal" onClick={addCharacter} className="w-full h-10 text-sm">Add Character</Button>
             </div>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl min-h-[400px] flex items-center justify-center border border-slate-200 shadow-sm relative overflow-hidden">
            {isGenerating ? (
               <div className="text-center space-y-4 p-8">
                 <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto"/>
                 <p className="text-slate-500 animate-pulse">Dreaming up your image...</p>
               </div>
            ) : resultImage ? (
              <img src={resultImage} alt="Generated" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center text-slate-400 p-8">
                <svg className="w-16 h-16 mx-auto mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <p>Preview area</p>
              </div>
            )}
          </div>
          
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm text-center">{error}</div>}

          <Button onClick={handleGenerate} isLoading={isGenerating} className="w-full shadow-lg shadow-indigo-200" disabled={!settings.prompt}>
            Generate Image
          </Button>

          {resultImage && (
             <Button variant="secondary" onClick={() => {
                const link = document.createElement('a');
                link.href = resultImage;
                link.download = `genstudio-${Date.now()}.png`;
                link.click();
             }} className="w-full">
               Download High-Res
             </Button>
          )}
        </div>
      </div>
    </div>
  );
};