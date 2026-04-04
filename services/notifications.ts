import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { NOTIFICATION_CHANNEL_ID, NOTIFICATION_CHANNEL_NAME } from "@/utils/constants";

// Configure how notifications appear when app is in foreground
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
      sound: "default",
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#6366f1",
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
  date: Date
): Promise<string> {
  const trigger = new Date(date);
  trigger.setHours(hour, minute, 0, 0);

  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Shlumpt",
      subtitle: label,
      body: `Time to wake up! ${label}`,
      sound: "default",
      categoryIdentifier: "alarm",
      data: { alarmId, type: "alarm" },
      ...(Platform.OS === "android" && {
        channelId: NOTIFICATION_CHANNEL_ID,
        priority: "max",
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
      options: { opensAppToForeground: false },
    },
    {
      identifier: "snooze",
      buttonTitle: "Snooze",
      options: { opensAppToForeground: false },
    },
  ]);
}
