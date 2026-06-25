/**
 * Error handling utilities
 */

import { ERROR_MESSAGES } from '../constants/index.js';

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, status, originalError) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.originalError = originalError;
  }
}

/**
 * Handles API errors and returns user-friendly messages
 * @param {Error} error - The error to handle
 * @returns {string} User-friendly error message
 */
export function getErrorMessage(error) {
  if (error instanceof APIError) {
    if (error.status >= 500) {
      return ERROR_MESSAGES.API_ERROR;
    }
    if (error.status === 400) {
      return ERROR_MESSAGES.MISSING_PROMPT;
    }
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return ERROR_MESSAGES.NETWORK_ERROR;
  }

  if (error.message === 'AbortError') {
    return ERROR_MESSAGES.TIMEOUT;
  }

  return error.message || ERROR_MESSAGES.API_ERROR;
}

/**
 * Logs errors to console in development
 * @param {string} context - Context/location of the error
 * @param {Error} error - The error object
 */
export function logError(context, error) {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[${context}]`, error);
  }
}
