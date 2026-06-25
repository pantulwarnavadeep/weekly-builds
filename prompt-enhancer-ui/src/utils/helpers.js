/**
 * Helper utilities for common operations
 */

import { ERROR_MESSAGES } from '../constants/index.js';

/**
 * Copies text to clipboard with error handling
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Sanitizes session name for file download
 * @param {string} name - Session name
 * @returns {string} Sanitized name
 */
export function sanitizeFileName(name) {
  return name.replace(/[^a-z0-9]+/gi, '_').toLowerCase() || 'session';
}

/**
 * Downloads markdown file
 * @param {Object} session - Session object with name and messages
 */
export function downloadMarkdown(session) {
  const markdown = [`# ${session.name}`];

  session.messages.forEach((message) => {
    markdown.push(
      `\n---\n\n**${message.role.toUpperCase()}**\n\n${message.content}`
    );
  });

  const blob = new Blob([markdown.join('\n')], {
    type: 'text/markdown;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFileName(session.name)}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * Loads sessions from localStorage with error handling
 * @param {Object} defaultSession - Default session to return if none found
 * @returns {Array} Array of sessions
 */
export function loadSessionsWithErrorHandling(defaultSession, STORAGE_KEY) {
  if (typeof window === 'undefined') return [defaultSession];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [defaultSession];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (error) {
    console.warn('Failed to load sessions:', error);
  }
  return [defaultSession];
}

/**
 * Saves sessions to localStorage with error handling
 * @param {Array} sessions - Sessions to save
 * @param {string} STORAGE_KEY - Storage key
 * @returns {boolean} Success status
 */
export function saveSessionsWithErrorHandling(sessions, STORAGE_KEY) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch (error) {
    console.warn('Failed to save sessions:', error);
    return false;
  }
}

/**
 * Evaluates prompt quality based on criteria
 * @param {string} prompt - Prompt to evaluate
 * @returns {Array} Array of quality items
 */
export function getPromptQuality(prompt, qualityCriteria) {
  return qualityCriteria.map((item) => ({
    label: item.label,
    passed: item.test.test(prompt)
  }));
}
