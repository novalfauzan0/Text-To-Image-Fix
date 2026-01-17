export enum AppMode {
  HOME = 'HOME',
  IMAGE_GEN = 'IMAGE_GEN',
  VIDEO_GEN = 'VIDEO_GEN',
}

export enum ImageStyle {
  REALISTIC = 'Realistic',
  ANIME = 'Anime',
  CINEMATIC = 'Cinematic',
  CARTOON = 'Cartoon',
  ILLUSTRATION = 'Illustration',
}

export enum VideoStyle {
  CINEMATIC = 'Cinematic',
  ANIMATED = 'Animated',
  REALISTIC = 'Realistic',
  FANTASY = 'Fantasy',
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
  FOUR_THREE = '4:3',
  THREE_FOUR = '3:4',
}

export enum ImageQuality {
  STANDARD = 'Standard',
  HIGH = 'High',
}

export enum VideoDuration {
  SHORT = '5s',
  MEDIUM = '10s',
  LONG = '15s',
}

export interface Character {
  id: string;
  name: string;
  description: string; // Gender, age, hair, clothes, etc.
  referenceImage?: File | null;
}

export interface GenerationSettings {
  prompt: string;
  referenceImage?: File | null;
  strictMode: boolean;
  activeCharacters: Character[]; 
}

export interface ImageSettings extends GenerationSettings {
  style: ImageStyle;
  aspectRatio: AspectRatio;
  quality: ImageQuality;
}

export interface VideoSettings extends GenerationSettings {
  style: VideoStyle;
  duration: VideoDuration;
  aspectRatio: AspectRatio;
  cameraMovement: string;
  isStoryboard: boolean;
  storyboardScenes?: string[]; // simplified list of scene descriptions
}