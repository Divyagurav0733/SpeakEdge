export const colors = {
  bg: '#08080F',
  card: '#14141F',
  border: '#26263A',
  text: '#F5F5FA',
  muted: '#9A9AB0',
  accent: '#7C3AED',
  good: '#22C55E',
  warn: '#F59E0B',
  bad: '#EF4444',
};

// Scores are never shown by colour alone (BRD accessibility requirement).
export function scoreLabel(v) {
  if (v === null || v === undefined) return 'Not measured';
  if (v >= 80) return 'Strong';
  if (v >= 60) return 'Fair';
  return 'Needs work';
}
