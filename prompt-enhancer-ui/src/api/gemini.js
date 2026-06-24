import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini API client
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

// We use gemini-1.5-flash for speed, or gemini-1.5-pro for complex reasoning.
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Optimizes a raw prompt into a structured format using Gemini.
 */
export async function optimizePrompt(rawPrompt) {
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error("Missing Gemini API Key. Please add it to the .env file.");
  }

  const systemInstruction = `You are an expert Prompt Engineer. 
The user will provide a raw, unstructured prompt. 
Your job is to transform this into a highly effective, structured prompt.
Return the optimized prompt primarily formatted in bullet points containing:
- Role/Persona
- Context
- Goal/Task
- Desired Output Format

Keep it concise, clear, and ready to be fed into an LLM. Do NOT answer the prompt itself, just rewrite it into a better prompt.`;

  const metaPrompt = `${systemInstruction}\n\nRaw Prompt:\n"${rawPrompt}"`;

  try {
    const result = await model.generateContent(metaPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error optimizing prompt:", error);
    throw error;
  }
}

/**
 * Generates the final response based on the structured prompt.
 */
export async function generateResponse(structuredPrompt) {
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error("Missing Gemini API Key. Please add it to the .env file.");
  }

  try {
    const result = await model.generateContent(structuredPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating response:", error);
    throw error;
  }
}
