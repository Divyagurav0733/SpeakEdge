import { API_BASE } from '../config';

const TIMEOUT_MS = 20000; // BRD: feedback within about 10 s on a normal connection; allow some slack.

export async function analyzeAnswer(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error (${res.status}).`);
    return data;
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('The feedback server took too long. Tap "Analyse" to try again.');
    }
    if (e.message && !e.message.startsWith('TypeError')) throw e;
    throw new Error('Could not reach the feedback server. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

export async function sendRating(payload) {
  try {
    await fetch(`${API_BASE}/api/feedback-rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Ratings are best effort; never block the user.
  }
}
