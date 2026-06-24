const API_BASE = '/api';

async function postJSON(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
}

export async function optimizePrompt(rawPrompt, tone = 'Balanced', outputStyle = 'Detailed') {
  const data = await postJSON('/optimize', {
    prompt: rawPrompt,
    tone,
    outputStyle
  });
  return data.optimizedPrompt;
}

export async function generateResponse(structuredPrompt) {
  const data = await postJSON('/generate', { prompt: structuredPrompt });
  return data.result;
}
