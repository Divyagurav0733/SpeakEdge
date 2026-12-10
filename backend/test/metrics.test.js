import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeMetrics } from '../src/metrics.js';

test('counts words, filler words and computes wpm', () => {
  const m = computeMetrics({ transcript: 'um I like coding basically', durationSeconds: 30 });
  assert.equal(m.wordCount, 5);
  assert.equal(m.fillerCount, 3);
  assert.equal(m.wpm, 10);
});

test('pace inside 110–160 wpm scores 100', () => {
  const words = Array(130).fill('word').join(' ');
  const m = computeMetrics({ transcript: words, durationSeconds: 60 });
  assert.equal(m.scores.pace, 100);
});

test('typed answer (no timing) has no pace score', () => {
  const m = computeMetrics({ transcript: 'I built a shopping app with a team of four', durationSeconds: 0 });
  assert.equal(m.scores.pace, null);
  assert.equal(m.wpm, null);
  assert.ok(m.scores.overall >= 0 && m.scores.overall <= 100);
});

test('long pauses reduce fluency', () => {
  const clean = computeMetrics({ transcript: Array(80).fill('a').join(' '), durationSeconds: 40, pauses: [] });
  const paused = computeMetrics({ transcript: Array(80).fill('a').join(' '), durationSeconds: 40, pauses: [2, 3, 4] });
  assert.ok(paused.scores.fluency < clean.scores.fluency);
  assert.equal(paused.longPauses, 3);
});

test('scores stay within 0 to 100', () => {
  const m = computeMetrics({ transcript: 'um um um uh like basically', durationSeconds: 5, pauses: [9, 9, 9, 9] });
  for (const k of ['overall', 'clarity', 'pace', 'fluency']) {
    if (m.scores[k] !== null) {
      assert.ok(m.scores[k] >= 0 && m.scores[k] <= 100, k);
    }
  }
});
