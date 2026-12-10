// Speaking metrics engine (BRD F1.4 and F1.5).
// Works on the transcript plus timing data sent by the app. Not phoneme-level.
const FILLERS = new Set(['um', 'uh', 'like', 'basically']);
const PAUSE_SECONDS = 1.5;

const round1 = (v) => Math.round(v * 10) / 10;
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));

export function computeMetrics({ transcript = '', durationSeconds = 0, pauses = [] }) {
  const words = transcript.toLowerCase().match(/[a-z']+/g) || [];
  const hasTiming = durationSeconds >= 1;
  const wpm = hasTiming ? Math.round(words.length / (durationSeconds / 60)) : null;
  const fillerCount = words.filter((w) => FILLERS.has(w)).length;
  const fillerRate = words.length ? (fillerCount / words.length) * 100 : 0;
  const longPauses = hasTiming ? pauses.filter((p) => p >= PAUSE_SECONDS).length : 0;

  const scores = scoreAnswer({ wordCount: words.length, wpm, fillerRate, longPauses, durationSeconds, hasTiming });

  return {
    wordCount: words.length,
    wpm,
    fillerCount,
    fillerRate: round1(fillerRate),
    longPauses,
    durationSeconds: Math.round(durationSeconds),
    scores,
  };
}

export function scoreAnswer({ wordCount, wpm, fillerRate, longPauses, durationSeconds, hasTiming }) {
  // Clarity: fewer filler words is better. Very short answers lose clarity.
  const clarity = clamp(100 - fillerRate * 5 - (wordCount < 10 ? 30 : 0));
  // Pace: 110–160 words per minute is comfortable. Typed answers have no pace score.
  const pace = hasTiming
    ? clamp(wpm >= 110 && wpm <= 160 ? 100 : 100 - Math.max(110 - wpm, wpm - 160) * 1.2)
    : null;
  // Fluency: each long pause costs points. Very short spoken answers lose points.
  const fluency = clamp(100 - longPauses * 12 - (hasTiming && durationSeconds < 20 ? 15 : 0));
  const overall =
    pace === null
      ? clamp(0.55 * clarity + 0.45 * fluency)
      : clamp(0.4 * clarity + 0.3 * pace + 0.3 * fluency);
  return { overall, clarity, pace, fluency };
}
