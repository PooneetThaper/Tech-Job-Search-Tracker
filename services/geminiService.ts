import { GoogleGenAI, Type } from "@google/genai";
import { JobApplication, JobStatus } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in process.env");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateInterviewPrep = async (job: JobApplication): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Error: API Key missing. Please configure your environment.";

  const prompt = `
    I am applying for a ${job.role} position at ${job.company}. 
    Current status: ${job.status}.
    
    Based on this company and role, provide:
    1. 3 likely technical questions they might ask.
    2. 1 behavioral question specific to their culture.
    3. A brief tip for the current stage (${STATUS_CONFIG_LABEL[job.status] || job.status}).

    Format the output as clean Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Speed over deep thought for this
      }
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate insights. Please check your connection.";
  }
};

export const analyzeJobDescription = async (description: string): Promise<{ keywords: string[], missingSkills: string[], summary: string }> => {
  const ai = getClient();
  if (!ai) throw new Error("API Key missing");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this job description for a software engineer. Extract key technical keywords, potential missing skills for a generalist, and a 1-sentence summary.\n\n${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary: { type: Type.STRING }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return { keywords: [], missingSkills: [], summary: "No analysis." };
    return JSON.parse(text);
  } catch (error) {
    console.error(error);
    return { keywords: [], missingSkills: [], summary: "Error analyzing text." };
  }
};

// Helper for labels inside service to avoid circular dependency if needed, 
// strictly mapping for the prompt
const STATUS_CONFIG_LABEL: Record<string, string> = {
  'TO_APPLY': 'Application Preparation',
  'REFERRAL_NEEDED': 'Networking',
  'APPLIED': 'Waiting',
  'RECRUITER_SCREEN': 'Recruiter Screen Prep',
  'TECH_SCREEN': 'Technical Interview',
  'ONSITE': 'Onsite Loop',
  'OFFER': 'Negotiation',
  'REJECTED': 'Retrospective',
  'WITHDRAWN': 'Closed'
};
