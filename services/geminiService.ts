import { GoogleGenAI, Type } from "@google/genai";
import { SearchGroundingResult, MapGroundingResult, ChecklistItem, QuizQuestion } from "../types";

// Helper to init AI
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// 1. FAST RESPONSES (Encyclopedia) - gemini-2.5-flash-lite
export const getFastDefinition = async (term: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest', // Alias for flash-lite
      contents: `Define the sailing term: "${term}". Keep it concise (under 50 words) and suitable for a beginner.`,
    });
    return response.text || "Definition not available.";
  } catch (error) {
    console.error("Fast definition error:", error);
    return "Could not retrieve definition.";
  }
};

// 2. SEARCH GROUNDING (Marketplace Research) - gemini-3-flash-preview
export const searchMarketInfo = async (query: string): Promise<{ text: string; sources: SearchGroundingResult[] }> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide current market pricing trends and reviews for: ${query}. Use real search data.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const sources: SearchGroundingResult[] = [];
    
    // Extract search grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || "Source",
            url: chunk.web.uri || "#"
          });
        }
      });
    }

    return {
      text: response.text || "No market data found.",
      sources: sources
    };
  } catch (error) {
    console.error("Search error:", error);
    return { text: "Error searching market data.", sources: [] };
  }
};

// 3. MAPS GROUNDING (Locations) - gemini-2.5-flash
export const findSailingLocations = async (query: string, lat?: number, lng?: number): Promise<{ text: string; places: MapGroundingResult[] }> => {
  const ai = getAI();
  try {
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    // Add location bias if available
    if (lat && lng) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find sailing related places: ${query}. List specific marinas, chandleries, or sailing schools.`,
      config: config
    });

    const places: MapGroundingResult[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
            // Note: The specific structure of maps chunks can vary, mapping best effort
            places.push({
                title: chunk.maps.title || "Location",
                address: "Check map link", // Maps tool often returns URI primarily
                placeId: chunk.maps.placeId,
                // Maps grounding usually gives a URI in the chunk to open Google Maps
            });
        }
      });
    }

    return {
      text: response.text || "No locations found.",
      places
    };
  } catch (error) {
    console.error("Maps error:", error);
    return { text: "Error finding locations.", places: [] };
  }
};

// 4. THINKING MODE (Tactics) - gemini-3-pro-preview with thinkingBudget
export const getTacticalAnalysis = async (scenario: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Analyze this sailing scenario and provide advanced tactical advice: ${scenario}`,
      config: {
        thinkingConfig: {
          thinkingBudget: 32768, // Max for Gemini 3 Pro
        }
      }
    });
    return response.text || "Could not generate tactical analysis.";
  } catch (error) {
    console.error("Thinking error:", error);
    return "Error during tactical analysis.";
  }
};

// 5. IMAGE ANALYSIS - gemini-3-pro-preview
export const analyzeSailingImage = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      }
    });
    return response.text || "Could not analyze image.";
  } catch (error) {
    console.error("Vision error:", error);
    return "Error analyzing image.";
  }
};

// 6. VIDEO UNDERSTANDING - gemini-3-pro-preview
export const analyzeSailingVideo = async (base64Video: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
            // Note: For heavy videos, File API is preferred, but for short clips (under 20MB) inline is often acceptable for demos
            // or we assume the user has compressed it.
          { inlineData: { mimeType: mimeType, data: base64Video } },
          { text: prompt }
        ]
      }
    });
    return response.text || "Could not analyze video.";
  } catch (error) {
    console.error("Video error:", error);
    return "Error analyzing video. Ensure the file is under the size limit or try a shorter clip.";
  }
};

// 7. GENERAL CHAT - gemini-3-pro-preview
export const streamChatResponse = async (history: {role: string, parts: {text: string}[]}[], message: string, onChunk: (text: string) => void) => {
    const ai = getAI();
    try {
        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: history,
            config: {
                systemInstruction: "You are an expert sailing instructor and naval architect. Answer questions with nautical precision but accessible language."
            }
        });
        
        const result = await chat.sendMessageStream({ message });
        for await (const chunk of result) {
            if (chunk.text) {
                onChunk(chunk.text);
            }
        }
    } catch (e) {
        console.error("Chat stream error", e);
        onChunk("\n[Connection Error: Please try again]");
    }
}

// 8. CHECKLIST GENERATOR - gemini-3-flash-preview (Structured Output)
export const generateSailingChecklist = async (topic: string): Promise<ChecklistItem[]> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Create a detailed and comprehensive sailing checklist for: "${topic}". Include at least 10-15 specific and practical tasks organized by relevant categories.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              task: {
                type: Type.STRING,
                description: 'The specific task to be performed.'
              },
              category: {
                type: Type.STRING,
                description: 'The category of the task (e.g., Safety, Engine, Deck, Navigation).'
              }
            },
            required: ['task', 'category']
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const items = JSON.parse(text);
    // Add client-side 'isCompleted' state
    return items.map((item: any) => ({ ...item, isCompleted: false }));

  } catch (error) {
    console.error("Checklist error:", error);
    return [];
  }
};

// 9. QUIZ GENERATOR - gemini-3-flash-preview (Structured)
export const generateQuizQuestion = async (): Promise<QuizQuestion | null> => {
    const ai = getAI();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Generate a challenging multiple-choice question about sailing terminology, rules of the road (COLREGs), or mechanics.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctAnswer: { type: Type.STRING, description: "The exact text of the correct option" },
                        explanation: { type: Type.STRING }
                    },
                    required: ['question', 'options', 'correctAnswer', 'explanation']
                }
            }
        });

        return JSON.parse(response.text || '{}') as QuizQuestion;
    } catch (e) {
        console.error("Quiz error", e);
        return null;
    }
};

// 10. DAILY TIP - gemini-flash-lite-latest (Fast)
export const getDailySailingTip = async (): Promise<string> => {
    const ai = getAI();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: "Provide one short, fascinating, and practical sailing tip or historical fact. Maximum 1 sentence."
        });
        return response.text || "Always keep one hand for the ship and one for yourself.";
    } catch (e) {
        return "Red sky at night, sailors delight.";
    }
};

// 11. NEWS CENTER - gemini-3-flash-preview (Search Grounding)
export const getSailingNews = async (topic: string): Promise<{ summary: string; articles: SearchGroundingResult[] }> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Find the latest news and updates regarding: "${topic}". Summarize the top 3-5 stories in a journalistic style. Focus on recent events.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const articles: SearchGroundingResult[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          articles.push({
            title: chunk.web.title || "News Source",
            url: chunk.web.uri || "#"
          });
        }
      });
    }

    return {
      summary: response.text || "No news found.",
      articles: articles
    };
  } catch (error) {
    console.error("News error:", error);
    return { summary: "Unable to fetch news at this time.", articles: [] };
  }
};