import { GoogleGenAI, Type } from "@google/genai";
import { IssueCategory } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an uploaded image of a drain or flood issue.
 * Determines the category, severity, and provides a brief description.
 */
export const analyzeReportImage = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: `Analyze this image for civic issues related to flooding or drainage in Chennai. 
                   Identify if it shows a clogged drain, waste dumping, waterlogging, or broken infrastructure.
                   Estimate the severity (LOW, MEDIUM, HIGH, CRITICAL).
                   Provide a short technical description.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              enum: [
                'CLOGGED_DRAIN',
                'WASTE_DUMPING',
                'WATERLOGGING',
                'BROKEN_INLET',
                'OTHER'
              ]
            },
            severity: {
              type: Type.STRING,
              enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
            },
            description: {
              type: Type.STRING
            },
            confidence: {
              type: Type.NUMBER
            }
          },
          required: ['category', 'severity', 'description']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No analysis returned");
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini Image Analysis Failed:", error);
    // Fallback for demo purposes if API fails or key is missing
    return {
      category: IssueCategory.OTHER,
      severity: 'MEDIUM',
      description: 'AI Analysis failed. Manual review required.',
      confidence: 0
    };
  }
};

/**
 * AI Assistant for residents to ask about flood safety, weather, or report status.
 * Uses Google Search grounding to get real-time info about Chennai.
 */
export const getFloodAssistantResponse = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User Query: ${query}`,
      config: {
        systemInstruction: "You are the 'FloodOps AI' assistant for Chennai. Help residents with flood safety, drain maintenance advice, and check recent weather news. Be concise and helpful.",
        tools: [{ googleSearch: {} }],
      },
    });

    return {
      text: response.text,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    };
  } catch (error) {
    console.error("Gemini Chat Failed:", error);
    return {
      text: "I'm having trouble connecting to the network. Please try again later.",
      groundingMetadata: null
    };
  }
};
