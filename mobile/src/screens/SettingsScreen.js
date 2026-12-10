import React, { useEffect, useState } from 'react';
import { View, Text, Switch, ScrollView, StyleSheet, Alert } from 'react-native';
import { Button, Card } from '../components/ui';
import { getSettings, saveSettings, clearAll } from '../lib/storage';
import { setDailyReminder } from '../lib/notifications';
import { colors } from '../theme';

const pad = (n) => String(n).padStart(2, '0');

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  async function update(next) {
    setSettings(next);
    await saveSettings(next);
    const ok = await setDailyReminder(next.reminderOn, next.reminderHour, next.reminderMinute);
    if (!ok) Alert.alert('Notifications are off', 'Turn on notifications for SpeakEdge in phone settings to get reminders.');
  }

  function shiftHour(delta) {
    update({ ...settings, reminderHour: (settings.reminderHour + delta + 24) % 24 });
  }

  function confirmDelete() {
    Alert.alert(
      'Delete all data?',
      'This removes your profile, history, and streak from this phone. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await clearAll();
            await setDailyReminder(false);
            navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
      <Card>
        <View style={styles.row}>
          <Text style={styles.label}>Daily reminder</Text>
          <Switch
            value={settings.reminderOn}
            onValueChange={(v) => update({ ...settings, reminderOn: v })}
            accessibilityLabel="Daily reminder"
          />
        </View>
        <Text style={styles.muted}>
          Reminder time: {pad(settings.reminderHour)}:{pad(settings.reminderMinute)}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button label="Earlier" variant="ghost" onPress={() => shiftHour(-1)} /></View>
          <View style={{ flex: 1 }}><Button label="Later" variant="ghost" onPress={() => shiftHour(1)} /></View>
        </View>
      </Card>

      <Card>
        <Text style={styles.label}>Privacy</Text>
        <Text style={styles.muted}>
          Audio is not stored. Transcripts and scores are saved on this phone. Each answer's transcript is sent to the feedback server to produce your score and tips.
        </Text>
        <Button label="Delete all my data" variant="ghost" onPress={confirmDelete} />
      </Card>

      <Text style={styles.muted}>SpeakEdge 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
