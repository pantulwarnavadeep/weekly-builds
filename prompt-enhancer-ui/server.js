import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;

// Constants
const MAX_PROMPT_LENGTH = 5000;
const MAX_RESPONSE_LENGTH = 50000;
const REQUEST_TIMEOUT = 30000;

/**
 * Validate environment setup
 */
if (!apiKey) {
  console.error('ERROR: GEMINI_API_KEY environment variable is not set.');
  console.error('Please set GEMINI_API_KEY in your .env file before starting the server.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * Middleware configuration
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200,
}));

// Limit request body size to prevent abuse
app.use(express.json({ limit: '10kb' }));

/**
 * Request logging middleware (development only)
 */
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

/**
 * Serve static files from dist directory
 */
app.use(express.static('dist'));

/**
 * Input validation helper
 */
function validatePrompt(prompt) {
  if (!prompt || typeof prompt !== 'string') {
    return { valid: false, error: 'Prompt must be a non-empty string.' };
  }

  const trimmed = prompt.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Prompt cannot be empty or whitespace only.' };
  }

  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Prompt exceeds maximum length of ${MAX_PROMPT_LENGTH} characters.`
    };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validates tone parameter
 */
function validateTone(tone) {
  const validTones = ['Balanced', 'Creative', 'Professional', 'Concise'];
  return validTones.includes(tone) ? tone : 'Balanced';
}

/**
 * Validates output style parameter
 */
function validateOutputStyle(style) {
  const validStyles = ['Detailed', 'Bullet list', 'Summary', 'Step-by-step'];
  return validStyles.includes(style) ? style : 'Detailed';
}

/**
 * Error handling helper
 */
function handleError(error, res, context = 'API Error') {
  console.error(`[${context}]`, error);

  if (error.name === 'GoogleGenerativeAIError') {
    if (error.message.includes('quota')) {
      return res.status(429).json({
        error: 'Rate limit exceeded. Please try again later.'
      });
    }
    if (error.message.includes('API key')) {
      return res.status(401).json({
        error: 'Authentication failed. Check API configuration.'
      });
    }
  }

  return res.status(500).json({
    error: process.env.NODE_ENV === 'development'
      ? error.message
      : 'Internal server error. Please try again later.'
  });
}

/**
 * POST /api/optimize - Optimize a prompt using AI
 */
app.post('/api/optimize', async (req, res) => {
  try {
    const { prompt, tone, outputStyle } = req.body;

    // Validate prompt
    const promptValidation = validatePrompt(prompt);
    if (!promptValidation.valid) {
      return res.status(400).json({ error: promptValidation.error });
    }

    // Validate optional parameters
    const validatedTone = validateTone(tone);
    const validatedStyle = validateOutputStyle(outputStyle);

    const systemInstruction = `You are an expert Prompt Engineer.
The user will provide a raw, unstructured prompt.
Your job is to transform this into a highly effective, structured prompt.
Return the optimized prompt primarily formatted in bullet points containing:
- Role/Persona
- Context
- Goal/Task
- Desired Output Format

Keep it concise, clear, and ready to be fed into an LLM. Do NOT answer the prompt itself, just rewrite it into a better prompt.`;

    const metaPrompt = `${systemInstruction}\n\nPreferred tone: ${validatedTone}\nDesired output style: ${validatedStyle}\n\nRaw Prompt:\n"${promptValidation.value}"`;

    // Add timeout protection
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const result = await model.generateContent(metaPrompt);
      const response = await result.response;
      const text = response.text();

      if (!text || text.length === 0) {
        throw new Error('Empty response from API');
      }

      clearTimeout(timeoutId);
      return res.json({ optimizedPrompt: text });
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch (error) {
    return handleError(error, res, 'POST /api/optimize');
  }
});

/**
 * POST /api/generate - Generate a response for a prompt
 */
app.post('/api/generate', async (req, res) => {
  try {
    const { prompt } = req.body;

    // Validate prompt
    const promptValidation = validatePrompt(prompt);
    if (!promptValidation.valid) {
      return res.status(400).json({ error: promptValidation.error });
    }

    // Add timeout protection
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const result = await model.generateContent(promptValidation.value);
      const response = await result.response;
      const text = response.text();

      if (!text || text.length === 0) {
        throw new Error('Empty response from API');
      }

      if (text.length > MAX_RESPONSE_LENGTH) {
        console.warn(`Response truncated from ${text.length} to ${MAX_RESPONSE_LENGTH} characters`);
        return res.json({ result: text.substring(0, MAX_RESPONSE_LENGTH) });
      }

      clearTimeout(timeoutId);
      return res.json({ result: text });
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch (error) {
    return handleError(error, res, 'POST /api/generate');
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    model: 'gemini-1.5-flash'
  });
});

/**
 * 404 Not Found handler
 */
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

/**
 * Global error handler
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Internal server error'
  });
});

/**
 * Graceful shutdown
 */
let server;

function gracefulShutdown() {
  console.log('Received shutdown signal, closing gracefully...');
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  }
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

/**
 * Start server
 */
server = app.listen(port, () => {
  console.log(`✓ API server running at http://localhost:${port}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ Max prompt length: ${MAX_PROMPT_LENGTH} characters`);
  console.log(`✓ Request timeout: ${REQUEST_TIMEOUT}ms`);
});
