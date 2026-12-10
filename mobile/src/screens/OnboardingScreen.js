import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Button, Chip, Card } from '../components/ui';
import { saveProfile } from '../lib/storage';
import { colors } from '../theme';

const GOALS = ['Placements', 'General speaking'];

export default function OnboardingScreen({ navigation }) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(GOALS[0]);

  async function start() {
    await saveProfile({ name: name.trim(), goal, createdAt: new Date().toISOString() });
    // Onboarding goal: one sample question right away so the user sees value in under a minute.
    navigation.reset({ index: 1, routes: [{ name: 'Home' }, { name: 'Practice' }] });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Welcome to SpeakEdge</Text>
      <Text style={styles.sub}>Speak. Score. Get placed. Two quick questions, then your first answer.</Text>

      <Card>
        <Text style={styles.label}>Your first name (optional)</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Aarav"
          placeholderTextColor={colors.muted}
          style={styles.input}
          maxLength={30}
        />
      </Card>

      <Card>
        <Text style={styles.label}>What is your goal?</Text>
        <View style={styles.row}>
          {GOALS.map((g) => (
            <Chip key={g} label={g} selected={goal === g} onPress={() => setGoal(g)} />
          ))}
        </View>
      </Card>

      <Button label="Start" onPress={start} />
      <Text style={styles.note}>
        Practice stays on your phone. Transcripts are sent to the feedback server to get your score. Audio is not stored.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20, gap: 14, justifyContent: 'center' },
  heading: { color: colors.text, fontSize: 28, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  input: {
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
