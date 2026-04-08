const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function safeFetch(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  } catch (err) {
    if (err.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Make sure the backend is running.');
    }
    throw err;
  }
}

export { API_BASE, safeFetch };

export async function fetchPassages(lengthFilter) {
  const qs = lengthFilter ? `?length=${lengthFilter}` : '';
  return safeFetch(`${API_BASE}/passages${qs}`);
}

export async function startSession(passageId) {
  return safeFetch(`${API_BASE}/sessions/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passageId }),
  });
}

export async function finishReading(sessionId) {
  return safeFetch(`${API_BASE}/sessions/${sessionId}/finish-reading`, {
    method: 'POST',
  });
}

export async function submitQuiz(sessionId, answers) {
  return safeFetch(`${API_BASE}/sessions/${sessionId}/submit-quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
}

export async function submitVoiceResult(passageId, readingTimeMs, spokenText) {
  return safeFetch(`${API_BASE}/results/voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passageId, readingTimeMs, spokenText }),
  });
}

export async function generatePassage(title, difficulty, length) {
  return safeFetch(`${API_BASE}/passages/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, difficulty, length }),
  });
}

export async function createCustomPassage(title, text, difficulty) {
  return safeFetch(`${API_BASE}/passages/custom`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, text, difficulty }),
  });
}

export async function fetchResults() {
  return safeFetch(`${API_BASE}/results`);
}
