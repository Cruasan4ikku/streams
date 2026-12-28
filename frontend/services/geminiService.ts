import { GoogleGenAI } from "@google/genai";
import { DailyStat, User } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY is not set in the environment.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAdminReport = async (stats: DailyStat[], users: User[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "AI Analysis unavailable: Missing API Key.";

  // Prepare context for the model
  const totalUsage = stats.reduce((acc, curr) => acc + curr.minutes, 0);
  const activeUsers = users.filter(u => u.status === 'ACTIVE').length;
  const summaryData = {
    totalStreamMinutes: totalUsage,
    activeUserCount: activeUsers,
    sampleStats: stats.slice(-10), // Last 10 days
  };

  const prompt = `
    You are a data analyst for a video streaming platform.
    Here is a summary of the recent platform data:
    ${JSON.stringify(summaryData, null, 2)}
    
    Please provide a concise, professional executive summary (max 3 paragraphs) of the platform's health, 
    pointing out any trends in the streaming usage over the last few days. 
    Suggest 2 actionable insights for the administrator to improve engagement or revenue.
    Do not use markdown formatting for the text body, plain text with clear spacing is fine.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate report due to an API error.";
  }
};