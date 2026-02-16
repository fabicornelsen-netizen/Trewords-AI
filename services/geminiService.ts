
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
};

export const startAcademicChat = (systemInstruction: string): Chat => {
  const ai = getAIClient();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction,
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
    },
  });
};

export const summarizeContent = async (content: string): Promise<string> => {
  const ai = getAIClient();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Bitte erstelle eine prägnante, strukturierte Zusammenfassung der folgenden akademischen Notizen auf Deutsch. Verwende Aufzählungspunkte und hebe Schlüsselkonzepte fett hervor:\n\n${content}`,
    config: {
        thinkingConfig: { thinkingBudget: 0 }
    }
  });
  return response.text || "Zusammenfassung konnte nicht erstellt werden.";
};

export const analyzeImage = async (prompt: string, base64Image: string): Promise<string> => {
    const ai = getAIClient();
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
            parts: [
                { text: `Analysiere dieses akademische Material und antworte auf Deutsch: ${prompt}` },
                { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } }
            ]
        }
    });
    return response.text || "Ich konnte das Bild nicht analysieren.";
};
