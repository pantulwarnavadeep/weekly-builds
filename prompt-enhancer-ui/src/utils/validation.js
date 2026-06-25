/**
 * Input validation utilities
 */

import { MAX_PROMPT_LENGTH } from '../constants/index.js';

/**
 * Validates and sanitizes prompt input
 * @param {string} prompt - The prompt to validate
 * @returns {Object} { valid: boolean, error?: string, value?: string }
 */
export function validatePrompt(prompt) {
  if (!prompt) {
    return { valid: false, error: 'Prompt is required.' };
  }

  const trimmed = prompt.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Prompt cannot be empty.' };
  }

  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or less.`
    };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validates tone parameter
 * @param {string} tone - The tone to validate
 * @param {string[]} validTones - List of valid tones
 * @returns {boolean}
 */
export function validateTone(tone, validTones) {
  return validTones.includes(tone);
}

/**
 * Sanitizes text to prevent XSS
 * @param {string} text - Text to sanitize
 * @returns {string}
 */
export function sanitizeText(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
