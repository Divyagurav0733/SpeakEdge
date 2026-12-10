// AI feedback (BRD F1.6). Calls Anthropic from the backend only.
// If no API key is set or the call fails, returns rule-based tips so the app never breaks.
import Anthropic from '@anthropic-ai/sdk';

const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

const SYSTEM = `You are an interview speaking coach for engineering students in India.
You receive an interview question, the student's spoken answer as a transcript, and speaking metrics.
Respond ONLY with JSON in this exact shape, no markdown, no preamble:
{"structure": "one or two sentences on how the answer is organised", "tips": ["tip", "tip"], "sampleAnswer": "an improved answer of 80 to 120 words"}
Give 2 or 3 specific, encouraging tips. Base everything on the transcript. Do not invent details about the student.`;

export async function getFeedback({ question, transcript, metrics }) {
  if (!client) return fallbackFeedback(metrics);
  try {
    const msg = await client.messages.create({
      model,
      max_tokens: 700,
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Question: ${question}\nTranscript: """${transcript}"""\nMetrics: ${JSON.stringify(metrics)}`,
        },
      ],
    });
    const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
    return {
      source: 'ai',
      structure: String(parsed.structure || ''),
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3).map(String) : [],
      sampleAnswer: parsed.sampleAnswer ? String(parsed.sampleAnswer) : null,
    };
  } catch (err) {
    console.error('AI feedback failed, using rule-based tips:', err.message);
    return fallbackFeedback(metrics);
  }
}

function fallbackFeedback(m) {
  const tips = [];
  if (m.fillerCount > 2) tips.push(`You used ${m.fillerCount} filler words. Replace them with a short silent pause.`);
  if (m.wpm !== null && m.wpm < 110) tips.push('Speak a little faster so the answer keeps the listener engaged.');
  if (m.wpm !== null && m.wpm > 160) tips.push('Slow down slightly so each point lands clearly.');
  if (m.longPauses > 1) tips.push('Plan your opening sentence so you can start without long pauses.');
  if (tips.length === 0) tips.push('Good pace and clarity. Add one concrete example to make the answer stronger.');
  return {
    source: 'fallback',
    structure: 'AI feedback is not configured on this server, so these tips are rule-based.',
    tips: tips.slice(0, 3),
    sampleAnswer: null,
  };
}
