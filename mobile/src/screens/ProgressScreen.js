import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Card } from '../components/ui';
import { getHistory, getStreak, dayKey } from '../lib/storage';
import { colors, scoreLabel } from '../theme';

const BAR_MAX = 120;

export default function ProgressScreen() {
  const [history, setHistory] = useState([]);
  const [streak, setStreak] = useState({ count: 0 });

  useFocusEffect(
    useCallback(() => {
      getHistory().then(setHistory);
      getStreak().then(setStreak);
    }, [])
  );

  // Last 7 calendar days, oldest first, with the average overall score per day.
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const items = history.filter((h) => h.date === key);
    const avg = items.length
      ? Math.round(items.reduce((s, h) => s + h.scores.overall, 0) / items.length)
      : null;
    days.push({ key, label: d.toLocaleDateString(undefined, { weekday: 'short' }), avg, count: items.length });
  }

  const week = days.reduce((s, d) => s + d.count, 0);
  const recent = history.slice(0, 7);
  const fillersAvg = recent.length
    ? (recent.reduce((s, h) => s + h.fillerCount, 0) / recent.length).toFixed(1)
    : '—';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
      <Card>
        <Text style={styles.label}>This week</Text>
        <Text style={styles.muted}>Answers: {week} · Streak: {streak.count} day{streak.count === 1 ? '' : 's'}</Text>
        <Text style={styles.muted}>Filler words per answer (last 7): {fillersAvg}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Score trend (daily average)</Text>
        <View style={styles.chart}>
          {days.map((d) => (
            <View key={d.key} style={styles.col}>
              <Text style={styles.barValue}>{d.avg === null ? '–' : d.avg}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[styles.bar, { height: d.avg === null ? 0 : (d.avg / 100) * BAR_MAX }]}
                  accessibilityLabel={d.avg === null ? `${d.label}: no answers` : `${d.label}: ${d.avg} out of 100, ${scoreLabel(d.avg)}`}
                />
              </View>
              <Text style={styles.muted}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={styles.label}>Recent answers</Text>
      {history.length === 0 ? (
        <Text style={styles.muted}>No answers yet. Your history stays on this phone.</Text>
      ) : (
        history.slice(0, 20).map((h) => (
          <Card key={h.id}>
            <Text style={styles.label}>{h.question}</Text>
            <Text style={styles.muted}>
              {h.scores.overall}/100 · {new Date(h.at).toLocaleString()}
            </Text>
            <Text style={styles.muted} numberOfLines={2}>{h.transcript}</Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 },
  col: { alignItems: 'center', flex: 1 },
  barValue: { color: colors.muted, fontSize: 11, marginBottom: 4 },
  barTrack: { height: BAR_MAX, justifyContent: 'flex-end' },
  bar: { width: 18, backgroundColor: colors.accent, borderRadius: 4 },
});
