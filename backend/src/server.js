import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import { computeMetrics } from './metrics.js';
import { getFeedback } from './feedback.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiEnabled: Boolean(process.env.ANTHROPIC_API_KEY) });
});

// Main endpoint: metrics + feedback for one answer.
app.post('/api/analyze', async (req, res) => {
  const { question, transcript, durationSeconds, pauses } = req.body || {};

  if (typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ error: 'Question is required.' });
  }
  if (typeof transcript !== 'string' || !transcript.trim()) {
    return res.status(400).json({ error: 'Transcript is empty. Record again or type your answer.' });
  }

  const duration = Math.min(Math.max(Number(durationSeconds) || 0, 0), 300);
  const pauseList = Array.isArray(pauses)
    ? pauses.map(Number).filter(Number.isFinite).slice(0, 200)
    : [];

  const metrics = computeMetrics({
    transcript: transcript.slice(0, 5000),
    durationSeconds: duration,
    pauses: pauseList,
  });
  const feedback = await getFeedback({ question: question.slice(0, 500), transcript: transcript.slice(0, 5000), metrics });

  res.json({ metrics, feedback });
});

// Thumbs up/down and "report a problem" (BRD F2.x supporting requirements).
app.post('/api/feedback-rating', (req, res) => {
  const { helpful, note } = req.body || {};
  const line = JSON.stringify({
    at: new Date().toISOString(),
    helpful: Boolean(helpful),
    note: String(note || '').slice(0, 500),
  });
  fs.appendFileSync('feedback.log', line + '\n');
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SpeakEdge API running on http://localhost:${PORT}`));
