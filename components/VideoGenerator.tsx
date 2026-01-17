import React, { useState, useEffect } from 'react';
import { Button, Card, FileUpload, Input, Select, TextArea, Toggle } from './UI';
import { VideoSettings, VideoStyle, VideoDuration, AspectRatio } from '../types';
import { generateVideo } from '../services/genAIService';

export const VideoGenerator: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [apiKeyVerified, setApiKeyVerified] = useState(false);
  const [settings, setSettings] = useState<VideoSettings>({
    prompt: '',
    style: VideoStyle.CINEMATIC,
    duration: VideoDuration.SHORT,
    cameraMovement: 'Static',
    isStoryboard: false,
    storyboardScenes: [''],
    strictMode: false,
    activeCharacters: [],
    referenceImage: null,
    aspectRatio: AspectRatio.LANDSCAPE,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [resultVideoUrl, setResultVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const hasKey = await aistudio.hasSelectedApiKey();
      setApiKeyVerified(hasKey);
    } else {
        // Fallback for dev environment without the injector, assume true or handle otherwise
        setApiKeyVerified(true);
    }
  };

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      await aistudio.openSelectKey();
      // Assume success as per prompt instructions (race condition mitigation)
      setApiKeyVerified(true);
    }
  };

  const handleGenerate = async () => {
    // Re-instantiate client logic is inside service
    setIsGenerating(true);
    setError(null);
    try {
      const url = await generateVideo(settings);
      setResultVideoUrl(url);
    } catch (e: any) {
        console.error(e);
        // Handle specific API errors
        if (
          e.message?.includes('Requested entity was not found') || 
          e.message?.includes('403') || 
          e.status === 403 ||
          e.toString().includes('Permission Denied')
        ) {
            setApiKeyVerified(false);
            setError("Permission denied or API Key issue. Please select a valid paid API key.");
        } else {
            setError("Failed to generate video. This can take a few minutes.");
        }
    } finally {
      setIsGenerating(false);
    }
  };

  const updateScene = (index: number, val: string) => {
    const scenes = [...(settings.storyboardScenes || [])];
    scenes[index] = val;
    setSettings({ ...settings, storyboardScenes: scenes });
  };

  const addScene = () => {
    setSettings({ ...settings, storyboardScenes: [...(settings.storyboardScenes || []), ''] });
  };

  if (!apiKeyVerified) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Setup Required</h2>
        <p className="mb-6 text-slate-600">To generate cinematic videos with Veo, you must select a paid API key from Google AI Studio.</p>
        <Button onClick={handleSelectKey} className="w-full mb-4">Select API Key</Button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
          View Billing Documentation
        </a>
        <Button variant="ghost" onClick={onBack} className="mt-4 w-full">Back to Home</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={onBack} className="!px-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Button>
        <h1 className="text-2xl font-bold text-slate-900">Text to Video (Veo)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="space-y-6">
            <Toggle 
              label="Storyboard Mode" 
              checked={settings.isStoryboard} 
              onChange={c => setSettings({...settings, isStoryboard: c})}
            />

            {!settings.isStoryboard ? (
              <TextArea 
                label="Prompt" 
                placeholder="Describe the video scene..." 
                value={settings.prompt}
                onChange={e => setSettings({...settings, prompt: e.target.value})}
              />
            ) : (
              <div className="space-y-3">
                <TextArea 
                   label="Global Story Concept"
                   placeholder="Overall theme..." 
                   value={settings.prompt}
                   onChange={e => setSettings({...settings, prompt: e.target.value})}
                />
                <h4 className="font-medium text-slate-700 text-sm">Scenes</h4>
                {settings.storyboardScenes?.map((scene, idx) => (
                  <TextArea 
                    key={idx} 
                    label={`Scene ${idx + 1}`} 
                    value={scene} 
                    onChange={e => updateScene(idx, e.target.value)}
                    className="!min-h-[60px]"
                  />
                ))}
                <Button variant="tonal" onClick={addScene} className="w-full text-sm h-10">Add Scene</Button>
              </div>
            )}

            <FileUpload 
              label="Reference Image" 
              selectedFile={settings.referenceImage}
              onFileSelect={f => setSettings({...settings, referenceImage: f})}
            />
          </Card>

          <Card className="space-y-4">
            <h3 className="font-semibold text-slate-800">Settings</h3>
            <Select 
              label="Style" 
              options={Object.values(VideoStyle)} 
              value={settings.style} 
              onChange={e => setSettings({...settings, style: e.target.value as VideoStyle})} 
            />
            <Select 
              label="Aspect Ratio" 
              options={[AspectRatio.LANDSCAPE, AspectRatio.PORTRAIT]} 
              value={settings.aspectRatio} 
              onChange={e => setSettings({...settings, aspectRatio: e.target.value as AspectRatio})} 
            />
            <Select 
              label="Camera Movement" 
              options={['Static', 'Pan', 'Zoom', 'Cinematic motion']} 
              value={settings.cameraMovement} 
              onChange={e => setSettings({...settings, cameraMovement: e.target.value})} 
            />
             <Select 
              label="Duration" 
              options={Object.values(VideoDuration)} 
              value={settings.duration} 
              onChange={e => setSettings({...settings, duration: e.target.value as VideoDuration})} 
            />
          </Card>
        </div>

        <div className="space-y-6">
          <div className="bg-black rounded-3xl min-h-[400px] flex items-center justify-center border border-slate-200 shadow-sm relative overflow-hidden">
            {isGenerating ? (
               <div className="text-center space-y-4 p-8 text-white">
                 <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto"/>
                 <p className="animate-pulse">Rendering video...</p>
                 <p className="text-xs text-slate-400">This may take a minute.</p>
               </div>
            ) : resultVideoUrl ? (
              <video src={resultVideoUrl} controls autoPlay loop className="w-full h-full" />
            ) : (
              <div className="text-center text-slate-600 p-8">
                <svg className="w-16 h-16 mx-auto mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <p>Video Preview</p>
              </div>
            )}
          </div>

          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm text-center">{error}</div>}

          <Button onClick={handleGenerate} isLoading={isGenerating} className="w-full shadow-lg shadow-indigo-200" disabled={!settings.prompt}>
            Generate Video (Veo)
          </Button>

           {resultVideoUrl && (
             <Button variant="secondary" onClick={() => {
                const link = document.createElement('a');
                link.href = resultVideoUrl;
                link.download = `genstudio-video-${Date.now()}.mp4`;
                link.click();
             }} className="w-full">
               Download MP4
             </Button>
          )}
        </div>
      </div>
    </div>
  );
};