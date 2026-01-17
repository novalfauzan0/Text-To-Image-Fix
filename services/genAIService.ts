import { GoogleGenAI, VideoGenerationReferenceType, VideoGenerationReferenceImage } from "@google/genai";
import { AspectRatio, ImageQuality, ImageSettings, VideoSettings } from "../types";

// Helper to convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

const getClient = () => {
  // Always fetch a fresh client to pick up potential API key updates
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- Prompt Enhancement ---
export const enhancePrompt = async (originalPrompt: string): Promise<string> => {
  if (!originalPrompt.trim()) return "";
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Rewrite the following creative prompt to be more detailed, cinematic, and descriptive, 
      optimized for a generative AI model. Do not change the core intent. 
      Keep it under 3 sentences. 
      Original prompt: "${originalPrompt}"`,
    });
    return response.text?.trim() || originalPrompt;
  } catch (e) {
    console.error("Prompt enhancement failed", e);
    return originalPrompt;
  }
};

// --- Image Generation (Imagen) ---
export const generateImage = async (settings: ImageSettings): Promise<string> => {
  const ai = getClient();
  const parts: any[] = [];

  // 1. Construct prompt
  let finalPrompt = settings.prompt;
  
  // Inject character details if any
  if (settings.activeCharacters && settings.activeCharacters.length > 0) {
    const charDesc = settings.activeCharacters.map(c => `Character ${c.name}: ${c.description}`).join('. ');
    finalPrompt = `${finalPrompt}. Featuring characters: ${charDesc}.`;
  }

  if (settings.strictMode) {
    finalPrompt = `[STRICT MODE: ENABLED] You must strictly adhere to the provided reference image for character identity, colors, and composition. Zero deviation allowed. ${finalPrompt}`;
  }
  finalPrompt += ` Style: ${settings.style}. High quality, detailed.`;

  // 2. Add Reference Image (Primary)
  if (settings.referenceImage) {
    const base64Data = await fileToBase64(settings.referenceImage);
    parts.push({
      inlineData: {
        mimeType: settings.referenceImage.type,
        data: base64Data,
      },
    });
  }

  // Add Character reference images (Imagen supports multiple images in input)
  // We append them as parts.
  if (settings.activeCharacters) {
    for (const char of settings.activeCharacters) {
      if (char.referenceImage) {
        const base64 = await fileToBase64(char.referenceImage);
        parts.push({
          inlineData: {
             mimeType: char.referenceImage.type,
             data: base64
          }
        });
        // Append text to associate this image
        parts.push({ text: `Reference image for character: ${char.name}`});
      }
    }
  }

  // 3. Add main text prompt
  parts.push({ text: finalPrompt });

  // 4. Select Model & Config
  const modelName = settings.quality === ImageQuality.HIGH 
    ? 'gemini-3-pro-image-preview' 
    : 'gemini-2.5-flash-image';

  const imageConfig: any = {
    aspectRatio: settings.aspectRatio,
  };
  
  if (modelName === 'gemini-3-pro-image-preview') {
      imageConfig.imageSize = "2K"; 
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        imageConfig
      }
    });

    for (const cand of response.candidates || []) {
      for (const part of cand.content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};

// --- Video Generation (Veo) ---
export const generateVideo = async (settings: VideoSettings): Promise<string> => {
  const ai = getClient();
  
  // 1. Construct Prompt
  let finalPrompt = settings.prompt;

  if (settings.isStoryboard && settings.storyboardScenes && settings.storyboardScenes.length > 0) {
    finalPrompt = `Generate a video following this storyboard sequence: ` + 
                  settings.storyboardScenes.map((s, i) => `Scene ${i+1}: ${s}`).join('. ') + 
                  `. ${finalPrompt}`;
  }
  
  if (settings.activeCharacters && settings.activeCharacters.length > 0) {
    const charDesc = settings.activeCharacters.map(c => `Character ${c.name}: ${c.description}`).join('. ');
    finalPrompt += `. Characters details: ${charDesc}`;
  }

  finalPrompt += `. Style: ${settings.style}. Camera Movement: ${settings.cameraMovement}.`;

  // 2. Prepare Reference Image (Image-to-Video)
  // Using 'veo-3.1-fast-generate-preview' for better accessibility/permissions.
  // It uses 'image' param for starting frame.
  let imageInput = undefined;

  if (settings.referenceImage) {
      const base64 = await fileToBase64(settings.referenceImage);
      imageInput = {
          imageBytes: base64,
          mimeType: settings.referenceImage.type
      };
  }

  // 3. Call Model
  const modelName = 'veo-3.1-fast-generate-preview';
  
  const config: any = {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: settings.aspectRatio,
  };

  try {
      let operation = await ai.models.generateVideos({
          model: modelName,
          prompt: finalPrompt,
          image: imageInput,
          config: config
      });

      // 4. Polling Loop
      while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5s
          operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!videoUri) {
          throw new Error("Video generation failed or no URI returned.");
      }

      // 5. Fetch Video Content
      // The URI needs the API key appended to download
      const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
      const videoBlob = await videoResponse.blob();
      return URL.createObjectURL(videoBlob);

  } catch (error) {
      console.error("Video generation error:", error);
      throw error;
  }
};