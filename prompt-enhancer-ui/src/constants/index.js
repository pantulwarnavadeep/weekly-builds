/**
 * Application constants
 */

export const STORAGE_KEY = 'prompt-enhancer-ui-sessions';
export const API_BASE = '/api';

export const TONE_OPTIONS = ['Balanced', 'Creative', 'Professional', 'Concise'];
export const OUTPUT_STYLE_OPTIONS = ['Detailed', 'Bullet list', 'Summary', 'Step-by-step'];

export const QUALITY_CRITERIA = [
  { label: 'Role / Persona', test: /role|persona/i },
  { label: 'Context', test: /context|background|scenario/i },
  { label: 'Goal / Task', test: /goal|task|objective/i },
  { label: 'Output Format', test: /format|bullet|list|paragraph|style|tone/i }
];

export const REQUEST_TIMEOUT = 30000; // 30 seconds
export const MAX_PROMPT_LENGTH = 5000;
export const MAX_RESPONSE_LENGTH = 50000;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  API_ERROR: 'API error. Please try again later.',
  MISSING_PROMPT: 'Prompt is required.',
  INVALID_PROMPT_LENGTH: `Prompt must be between 1 and ${MAX_PROMPT_LENGTH} characters.`,
  TIMEOUT: 'Request timed out. Please try again.',
  CLIPBOARD_ERROR: 'Failed to copy to clipboard.',
  STORAGE_ERROR: 'Failed to save to local storage.',
};
