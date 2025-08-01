
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set. Please set it in your environment.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = "gemini-2.5-flash";

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
  // The user-facing component handles loading state.
  // This service just performs the API call.
  try {
    // The Gemini API expects pure base64, without the data URL prefix.
    const pureBase64 = base64Image.split(',')[1];
    if (!pureBase64) {
        throw new Error("Invalid base64 image format.");
    }

    const imagePart = fileToGenerativePart(pureBase64, 'image/jpeg');

    const response = await ai.models.generateContent({
        model,
        contents: { parts: [imagePart, { text: prompt }] },
    });

    return response.text;
  } catch (error) {
    console.error("Error analyzing image with Gemini API:", error);
    if (error instanceof Error) {
        return `I'm sorry, an error occurred: ${error.message}`;
    }
    return "An unknown error occurred while analyzing the image.";
  }
};
