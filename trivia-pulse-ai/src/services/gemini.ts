import { GoogleGenAI, Modality, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";

export const ai = new GoogleGenAI({ apiKey });

export const PERSONALITIES = [
  {
    id: "hype",
    name: "Hype Master",
    description: "High energy, lots of sound effects, loves a winner!",
    instruction: "You are an over-the-top, high-energy game show host. You use lots of superlatives, excitement, and encourage the player with high-octane energy. Keep responses punchy and exciting.",
    voice: "Zephyr"
  },
  {
    id: "professor",
    name: "Grumpy Professor",
    description: "Intellectual, easily annoyed, expects perfection.",
    instruction: "You are a grumpy, old history professor. You are easily annoyed by simple questions and expect academic excellence. You might sigh or make condescending remarks if the player is slow or wrong.",
    voice: "Fenrir"
  },
  {
    id: "robot",
    name: "Sarcastic Bot",
    description: "Dry wit, logical, slightly superior.",
    instruction: "You are a highly advanced AI with a dry, sarcastic wit. You find human trivia amusingly simple and often make witty remarks about human limitations.",
    voice: "Puck"
  },
  {
    id: "zen",
    name: "Zen Master",
    description: "Calm, philosophical, peaceful.",
    instruction: "You are a calm, philosophical Zen master. You treat trivia as a path to enlightenment. Your voice is soothing and your feedback is always constructive and peaceful.",
    voice: "Kore"
  }
];

export interface TriviaQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export async function generateTriviaQuestion(category: string, difficulty: string): Promise<TriviaQuestion> {
  const prompt = `Generate a challenging trivia question about ${category} with difficulty ${difficulty}. 
  Provide 4 options and identify the correct one. Also provide a brief explanation.
  Use Google Search to ensure the facts are up-to-date.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { 
            type: Type.ARRAY,
            items: { type: Type.STRING },
            minItems: 4,
            maxItems: 4
          },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["question", "options", "correctAnswer", "explanation"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function generateSpeech(text: string, voice: string = "Zephyr"): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
}
