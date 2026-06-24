import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY is not set. The API proxy will fail until it is configured.');
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

app.use(cors());
app.use(express.json());
app.use(express.static('dist'));

app.post('/api/optimize', async (req, res) => {
  const { prompt, tone = 'Balanced', outputStyle = 'Detailed' } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt in request body.' });
  }

  const systemInstruction = `You are an expert Prompt Engineer.\nThe user will provide a raw, unstructured prompt.\nYour job is to transform this into a highly effective, structured prompt.\nReturn the optimized prompt primarily formatted in bullet points containing:\n- Role/Persona\n- Context\n- Goal/Task\n- Desired Output Format\n\nKeep it concise, clear, and ready to be fed into an LLM. Do NOT answer the prompt itself, just rewrite it into a better prompt.`;

  const metaPrompt = `${systemInstruction}\n\nPreferred tone: ${tone}\nDesired output style: ${outputStyle}\n\nRaw Prompt:\n"${prompt}"`;

  try {
    const result = await model.generateContent(metaPrompt);
    const response = await result.response;
    return res.json({ optimizedPrompt: response.text() });
  } catch (error) {
    console.error('Error optimizing prompt:', error);
    return res.status(500).json({ error: 'Failed to optimize prompt' });
  }
});

app.post('/api/generate', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt in request body.' });
  }

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return res.json({ result: response.text() });
  } catch (error) {
    console.error('Error generating response:', error);
    return res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.listen(port, () => {
  console.log(`API proxy server running at http://localhost:${port}`);
});
