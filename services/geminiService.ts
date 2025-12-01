import { GoogleGenAI, Type } from "@google/genai";
import { ParsedContactResult } from '../types';

const apiKey = process.env.API_KEY || '';

// Initialize Gemini client
// Note: In a real production app, you might want to handle the missing key more gracefully in the UI.
const ai = new GoogleGenAI({ apiKey });

/**
 * Parses unstructured text to extract contact information.
 */
export const parseContactFromText = async (text: string): Promise<ParsedContactResult> => {
  if (!text.trim()) {
    throw new Error("Input text is empty");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract contact information from the following text. If a field is missing, leave it as an empty string. Infer the category (Family, Work, Friend, Other) based on context if possible, otherwise default to 'Other'.
      
      Text to parse:
      "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Full name of the contact" },
            phone: { type: Type.STRING, description: "Phone number formatted standardized" },
            email: { type: Type.STRING, description: "Email address" },
            category: { type: Type.STRING, description: "Category: Family, Work, Friend, or Other" },
          },
          required: ["name", "phone", "email", "category"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");
    
    return JSON.parse(resultText) as ParsedContactResult;
  } catch (error) {
    console.error("Gemini parse error:", error);
    throw new Error("Failed to parse contact information via AI.");
  }
};

/**
 * Generates dummy contacts for demo purposes.
 */
export const generateDummyContacts = async (count: number): Promise<ParsedContactResult[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate ${count} realistic, fictional Korean contact entries. Mix different categories.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              phone: { type: Type.STRING },
              email: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ["name", "phone", "email", "category"]
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) return [];
    
    return JSON.parse(resultText) as ParsedContactResult[];
  } catch (error) {
    console.error("Gemini generation error:", error);
    return [];
  }
};