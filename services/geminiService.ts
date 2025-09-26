
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  if (!text.trim()) {
    return "";
  }
  
  const prompt = `Translate the following text from ${sourceLang} to ${targetLang}.
Provide ONLY the raw translated text, without any additional explanations, introductions, or quotation marks.

Text to translate:
---
${text}
---
`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error translating text:", error);
    throw new Error("Failed to get a translation. Please check your API key and network connection.");
  }
}
