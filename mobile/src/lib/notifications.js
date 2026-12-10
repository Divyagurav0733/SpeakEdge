// Daily reminder (BRD F2.3).
import * as Notifications from 'expo-notifications';

export async function setDailyReminder(on, hour, minute) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!on) return true;

  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;

  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Daily reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Your 5-minute drill is ready',
      body: 'Three interview questions. Speak your answers aloud.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: 'reminders',
    },
  });
  return true;
}
