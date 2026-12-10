import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card } from '../components/ui';
import { dailyDrill } from '../data/questions';
import { getProfile, getStreak, getHistory, dayKey } from '../lib/storage';
import { colors } from '../theme';

export default function HomeScreen({ navigation }) {
  const [name, setName] = useState('');
  const [streak, setStreak] = useState(0);
  const [doneToday, setDoneToday] = useState(0);
  const drill = dailyDrill();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const profile = await getProfile();
        const st = await getStreak();
        const history = await getHistory();
        if (!active) return;
        setName(profile?.name || '');
        setStreak(st.last === dayKey() || st.last === dayKeyYesterday() ? st.count : 0);
        setDoneToday(history.filter((h) => h.date === dayKey()).length);
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
      <Text style={styles.heading}>{name ? `Hi ${name}` : 'Hi there'}</Text>

      <Card>
        <Text style={styles.label}>Streak</Text>
        <Text style={styles.big}>{streak} day{streak === 1 ? '' : 's'}</Text>
        <Text style={styles.muted}>Answers today: {doneToday}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Today's 5-minute drill</Text>
        {drill.map((q, i) => (
          <Text key={q.id} style={styles.muted}>
            {i + 1}. {q.text}
          </Text>
        ))}
        <Button label="Start daily drill" onPress={() => navigation.navigate('Practice', { questions: drill })} />
      </Card>

      <Button label="Practice by topic" variant="ghost" onPress={() => navigation.navigate('Practice')} />
      <Button label="My progress" variant="ghost" onPress={() => navigation.navigate('Progress')} />
      <Button label="Settings" variant="ghost" onPress={() => navigation.navigate('Settings')} />
    </ScrollView>
  );
}

function dayKeyYesterday() {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return dayKey(y);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  heading: { color: colors.text, fontSize: 26, fontWeight: '700' },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  big: { color: colors.text, fontSize: 32, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
