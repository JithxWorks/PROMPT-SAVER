import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `You are an expert AI prompt engineer. Improve the following AI prompt.

Make it:
- clearer
- more detailed
- more structured
- preserve the original meaning
- optimize for LLM performance

Return ONLY the improved prompt. Do not include any explanations, headers, or meta-commentary.`;

let genAI: GoogleGenerativeAI | null = null;

const getGenAI = (): GoogleGenerativeAI => {
  if (!genAI) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Gemini API key not configured. Set VITE_GEMINI_API_KEY in your environment.');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

export interface EnhanceResult {
  enhanced: string;
  original: string;
}

export const enhancePrompt = async (
  prompt: string,
  signal?: AbortSignal
): Promise<EnhanceResult> => {
  if (!prompt.trim()) {
    throw new Error('Please provide a prompt to enhance.');
  }

  const ai = getGenAI();
  const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      if (signal?.aborted) {
        throw new Error('Request cancelled');
      }

      const result = await model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${SYSTEM_PROMPT}\n\nOriginal prompt:\n${prompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      });

      const response = result.response;
      const text = response.text();

      if (!text) {
        throw new Error('Empty response from AI');
      }

      return {
        enhanced: text.trim(),
        original: prompt,
      };
    } catch (error: unknown) {
      if (signal?.aborted) {
        throw new Error('Request cancelled');
      }

      const err = error as { status?: number; message?: string };

      if (err.status === 429) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        lastError = error as Error;
        continue;
      }

      if (err.status === 500 || err.status === 503) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        lastError = error as Error;
        continue;
      }

      throw error;
    }
  }

  throw lastError || new Error('Failed to enhance prompt after retries');
};

export const isGeminiConfigured = (): boolean => {
  return Boolean(import.meta.env.VITE_GEMINI_API_KEY);
};
