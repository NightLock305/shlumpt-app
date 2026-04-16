import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { NOTIFICATION_CHANNEL_ID, NOTIFICATION_CHANNEL_NAME } from "@/utils/constants";

// Configure how notifications appear when app is in foreground
// Return shouldShowAlert: false so we can handle foreground alarms ourselves
// by navigating to the alarm-ring screen
// This handler runs ONLY when the app is in the FOREGROUND.
// For alarms: show the banner briefly with sound so the user hears something,
// then the addNotificationReceivedListener in _layout.tsx navigates to alarm-ring
// which takes over with looping audio.
// When backgrounded/killed, iOS delivers the notification directly with the .caf sound.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
});

export async function setupNotifications(): Promise<boolean> {
  // Create Android notification channel
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: NOTIFICATION_CHANNEL_NAME,
      importance: Notifications.AndroidImportance.MAX,
      sound: "alarm-loop-30s.caf",
      vibrationPattern: [0, 500, 250, 500, 250, 500],
      lightColor: "#92B4C7",
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: true,
    });
  }

  // Request permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowSound: true,
        allowBadge: false,
        allowCriticalAlerts: true,
      },
    });
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function scheduleAlarmNotification(
  alarmId: string,
  hour: number,
  minute: number,
  label: string,
  date: Date,
  soundId?: string
): Promise<string> {
  const trigger = new Date(date);
  trigger.setHours(hour, minute, 0, 0);

  // Use system default sound for the notification banner.
  // The alarm-ring screen handles persistent looping audio via expo-audio.
  const alarmSound = soundId === "none" ? false : "default";

  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title: "⏰ Shlumpt",
      subtitle: label,
      body: `Time to wake up! ${label}`,
      sound: alarmSound,
      categoryIdentifier: "alarm",
      interruptionLevel: "timeSensitive",
      data: { alarmId, type: "alarm" },
      ...(Platform.OS === "android" && {
        channelId: NOTIFICATION_CHANNEL_ID,
        priority: "max",
        vibrate: [0, 500, 250, 500, 250, 500],
      }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
    },
  });

  return identifier;
}

export async function cancelAlarmNotification(
  identifier: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}

export async function cancelAllAlarmNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}

// Set up notification categories for iOS (snooze/dismiss actions)
export async function setupNotificationCategories(): Promise<void> {
  await Notifications.setNotificationCategoryAsync("alarm", [
    {
      identifier: "dismiss",
      buttonTitle: "Dismiss",
      options: { opensAppToForeground: true },
    },
    {
      identifier: "snooze",
      buttonTitle: "Snooze",
      options: { opensAppToForeground: true },
    },
  ]);
}
