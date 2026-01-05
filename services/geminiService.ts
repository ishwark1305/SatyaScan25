
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ContentType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    trustScore: { type: Type.NUMBER, description: "A score from 0 to 100 where 100 is perfectly trustworthy" },
    verdict: { type: Type.STRING, description: "One of: SAFE, WARNING, DANGER" },
    explanation: { type: Type.STRING, description: "Detailed explanation in English" },
    hindiExplanation: { type: Type.STRING, description: "Detailed explanation in Hindi" },
    detectedType: { type: Type.STRING, description: "One of: NEWS, SCAM, GENERAL" },
    indicators: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Specific red flags or green flags found"
    }
  },
  required: ["trustScore", "verdict", "explanation", "hindiExplanation", "detectedType", "indicators"]
};

export async function analyzeContent(content: string, isUrl: boolean = false): Promise<AnalysisResult> {
  const prompt = `
    Analyze the following ${isUrl ? 'webpage content extracted from a URL' : 'text message/content'}.
    Determine if it is fake news, a scam (lottery, job, UPI, KYC, investment), or legitimate information.
    
    Content: "${content}"
    
    Guidelines:
    - If it's a scam, look for pressure tactics, suspicious links, or too-good-to-be-true offers.
    - If it's news, check for sensationalism, bias, or lack of factual basis.
    - Provide a Trust Score (0-100). 100 is highly credible, 0 is a confirmed scam.
    - Provide reasoning in both English and Hindi.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      }
    });

    const data = JSON.parse(response.text || '{}') as AnalysisResult;
    return data;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Failed to analyze content. Please try again.");
  }
}

export async function translateExplanation(text: string, targetLanguage: string): Promise<string> {
  const prompt = `Translate the following analysis explanation into ${targetLanguage}. Keep the tone professional and helpful.
  
  Text: "${text}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text || "Translation failed.";
  } catch (error) {
    console.error("Translation failed:", error);
    return "Error during translation.";
  }
}

export async function fetchUrlContent(url: string): Promise<string> {
  try {
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    const data = await response.json();
    const text = data.contents.replace(/<[^>]*>?/gm, ' ').substring(0, 5000);
    return text;
  } catch (err) {
    return `Could not fetch content from ${url} directly. Please paste the text manually.`;
  }
}
