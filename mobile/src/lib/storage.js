// On-device storage (BRD F2.4 offline history). Audio is never stored; only transcripts and scores.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  profile: 'se.profile',
  history: 'se.history',
  streak: 'se.streak',
  settings: 'se.settings',
};

async function read(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function write(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// Local calendar day as YYYY-MM-DD (not UTC, so streaks follow the user's day).
export function dayKey(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export const getProfile = () => read(KEYS.profile, null);
export const saveProfile = (p) => write(KEYS.profile, p);

export const getSettings = () =>
  read(KEYS.settings, { reminderOn: false, reminderHour: 19, reminderMinute: 0 });
export const saveSettings = (s) => write(KEYS.settings, s);

export const getHistory = () => read(KEYS.history, []);

export const getStreak = () => read(KEYS.streak, { count: 0, last: null });

export async function addSession(session) {
  const history = await getHistory();
  history.unshift(session);
  await write(KEYS.history, history.slice(0, 300));
  await updateStreak(session.date);
}

async function updateStreak(today) {
  const st = await getStreak();
  if (st.last === today) return;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const count = st.last === dayKey(y) ? st.count + 1 : 1;
  await write(KEYS.streak, { count, last: today });
}

export async function clearAll() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
