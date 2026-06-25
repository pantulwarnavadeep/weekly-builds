/**
 * Enhanced API client with error handling and timeout support
 */

import { API_BASE, REQUEST_TIMEOUT } from '../constants/index.js';
import { APIError, logError } from '../utils/errorHandler.js';
import { validatePrompt, validateTone } from '../utils/validation.js';
import { TONE_OPTIONS, OUTPUT_STYLE_OPTIONS } from '../constants/index.js';

/**
 * Makes a POST request with timeout and error handling
 * @param {string} path - API endpoint path
 * @param {Object} body - Request body
 * @param {number} timeout - Request timeout in milliseconds
 * @returns {Promise<Object>} Response data
 */
async function postJSON(path, body, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let errorData = {};
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: `HTTP ${response.status}` };
      }
      throw new APIError(
        errorData.error || `API Error: ${response.status}`,
        response.status,
        errorData
      );
    }

    return response.json();
  } catch (error) {
    logError('postJSON', error);
    if (error.name === 'AbortError') {
      throw new Error(
        `Request timed out after ${timeout}ms. Please check your connection.`
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Optimizes a prompt using the API
 * @param {string} rawPrompt - The raw prompt to optimize
 * @param {string} tone - Desired tone
 * @param {string} outputStyle - Desired output style
 * @returns {Promise<string>} Optimized prompt
 */
export async function optimizePrompt(rawPrompt, tone = 'Balanced', outputStyle = 'Detailed') {
  // Validate inputs
  const promptValidation = validatePrompt(rawPrompt);
  if (!promptValidation.valid) {
    throw new Error(promptValidation.error);
  }

  if (!validateTone(tone, TONE_OPTIONS)) {
    tone = 'Balanced';
  }

  if (!validateTone(outputStyle, OUTPUT_STYLE_OPTIONS)) {
    outputStyle = 'Detailed';
  }

  try {
    const data = await postJSON('/optimize', {
      prompt: promptValidation.value,
      tone,
      outputStyle
    });

    if (!data.optimizedPrompt) {
      throw new Error('No optimized prompt returned from API');
    }

    return data.optimizedPrompt;
  } catch (error) {
    logError('optimizePrompt', error);
    throw error;
  }
}

/**
 * Generates a response for a prompt using the API
 * @param {string} structuredPrompt - The structured prompt
 * @returns {Promise<string>} Generated response
 */
export async function generateResponse(structuredPrompt) {
  const promptValidation = validatePrompt(structuredPrompt);
  if (!promptValidation.valid) {
    throw new Error(promptValidation.error);
  }

  try {
    const data = await postJSON('/generate', {
      prompt: promptValidation.value
    });

    if (!data.result) {
      throw new Error('No result returned from API');
    }

    return data.result;
  } catch (error) {
    logError('generateResponse', error);
    throw error;
  }
}
