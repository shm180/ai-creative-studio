
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

export const getAIClient = () => {
  return new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
};

export const checkApiKeySelection = async (): Promise<boolean> => {
  const aistudio = (window as any).aistudio;
  if (typeof aistudio?.hasSelectedApiKey === 'function') {
    return await aistudio.hasSelectedApiKey();
  }
  return true; // Fallback if not in environment
};

export const openKeySelection = async () => {
  const aistudio = (window as any).aistudio;
  if (typeof aistudio?.openSelectKey === 'function') {
    await aistudio.openSelectKey();
  }
};

export async function generateImage(prompt: string, model: string = 'gemini-2.5-flash-image', config: any = {}, referenceImage?: { data: string, mimeType: string }) {
  const ai = getAIClient();
  
  const parts: any[] = [{ text: prompt }];
  
  if (referenceImage) {
    parts.unshift({
      inlineData: {
        data: referenceImage.data,
        mimeType: referenceImage.mimeType,
      },
    });
  }

  const imageConfig: any = {
    aspectRatio: config.aspectRatio || '1:1',
  };

  // imageSize is only supported for gemini-3-pro-image-preview and gemini-3.1-flash-image-preview
  if (model.includes('pro') || model.includes('3.1')) {
    imageConfig.imageSize = config.imageSize || '1K';
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      imageConfig,
    },
  });

  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error("No candidates returned from Gemini");
  }

  for (const part of candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data returned from Gemini");
}

export async function analyzeImage(prompt: string, imageBase64: string, mimeType: string) {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: imageBase64, mimeType } },
        { text: prompt }
      ]
    },
  });
  return response.text;
}

export async function editImage(prompt: string, imageBase64: string, mimeType: string) {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: imageBase64, mimeType } },
        { text: prompt }
      ]
    },
  });

  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) return null;

  for (const part of candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export async function generateVeoVideo(prompt: string, imageBase64?: string, mimeType?: string, aspectRatio: '16:9' | '9:16' = '16:9') {
  const ai = getAIClient();
  
  const payload: any = {
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio,
    }
  };

  if (imageBase64 && mimeType) {
    payload.image = {
      imageBytes: imageBase64,
      mimeType,
    };
  }

  let operation = await ai.models.generateVideos(payload);

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed");
  
  const response = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': import.meta.env.VITE_GEMINI_API_KEY || '',
    },
  });
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
