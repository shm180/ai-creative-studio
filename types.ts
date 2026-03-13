
export enum ImageStyle {
  MODERN = 'Modern',
  MINIMAL = 'Minimal',
  CORPORATE = 'Corporate',
  GRADIENT = 'Gradient',
  ABSTRACT = 'Abstract',
  TECH = 'Tech',
  CUSTOM = 'Custom'
}

export interface GeneratedImage {
  url: string;
  width: number;
  height: number;
  filename: string;
}

export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9';
export type ImageSize = '1K' | '2K' | '4K';
