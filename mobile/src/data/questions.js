// Categorised interview question bank (BRD F1.1).
// 4 categories x 3 questions = 12. 12 and 5 are coprime, which the daily drill relies on.
export const CATEGORIES = ['Self-introduction', 'Strengths & weaknesses', 'Project explanation', 'HR basics'];

export const QUESTIONS = [
  { id: 'si-1', category: 'Self-introduction', text: 'Tell me about yourself.' },
  { id: 'si-2', category: 'Self-introduction', text: 'Walk me through your background in one minute.' },
  { id: 'si-3', category: 'Self-introduction', text: 'What should we know about you that is not on your resume?' },
  { id: 'sw-1', category: 'Strengths & weaknesses', text: 'What is your greatest strength?' },
  { id: 'sw-2', category: 'Strengths & weaknesses', text: 'What is a weakness you are working on?' },
  { id: 'sw-3', category: 'Strengths & weaknesses', text: 'How do you handle criticism?' },
  { id: 'pe-1', category: 'Project explanation', text: 'Explain a project you are proud of.' },
  { id: 'pe-2', category: 'Project explanation', text: 'What was the hardest technical problem you faced in a project?' },
  { id: 'pe-3', category: 'Project explanation', text: 'What would you do differently in your project today?' },
  { id: 'hr-1', category: 'HR basics', text: 'Why should we hire you?' },
  { id: 'hr-2', category: 'HR basics', text: 'Where do you see yourself in five years?' },
  { id: 'hr-3', category: 'HR basics', text: 'Why do you want to work with us?' },
];

// The 3-question daily drill (BRD F2.1). Same questions for everyone on the same day.
export function dailyDrill(date = new Date()) {
  const dayNum = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const picks = [];
  for (let i = 0; picks.length < 3 && i < 100; i++) {
    const q = QUESTIONS[(dayNum * 7 + i * 5) % QUESTIONS.length];
    if (!picks.includes(q)) picks.push(q);
  }
  return picks;
}
