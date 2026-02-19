
import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

export async function extractFlashcardsFromImage(base64Image: string): Promise<Flashcard[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Extract the Thai words and their Myanmar meanings from this educational image. 
    The image usually has a Thai word on top and a Myanmar translation below it.
    Return a JSON array of objects with: 'thai', 'myanmar', and 'pronunciation' (Romanized Thai pronunciation).
    Ensure you capture every pair present in the image.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1] || base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              thai: { type: Type.STRING },
              myanmar: { type: Type.STRING },
              pronunciation: { type: Type.STRING }
            },
            required: ["thai", "myanmar"]
          }
        }
      }
    });

    const result = JSON.parse(response.text || "[]");
    return result.map((item: any, index: number) => ({
      ...item,
      id: `card-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error in Gemini Extraction:", error);
    throw error;
  }
}
