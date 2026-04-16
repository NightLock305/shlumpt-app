import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as Notifications from "expo-notifications";
import "react-native-reanimated";
import "@/global.css";

import { useColorScheme } from "@/components/useColorScheme";
import { useSession } from "@/hooks/useSession";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { AudioModule } from "expo-audio";
import { setupNotifications, setupNotificationCategories } from "@/services/notifications";
import { rescheduleAllAlarms } from "@/services/alarmScheduler";
import { initAudioAssets } from "@/services/audio";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    setupNotifications();
    setupNotificationCategories();
    // Initialize audio: set session to playback mode and pre-download sound assets
    AudioModule.setAudioModeAsync({ playsInSilentMode: true });
    initAudioAssets();
  }, []);

  if (!loaded) return null;

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { session, loading } = useSession();
  const hasOnboarded = useSettingsStore((s) => s.hasOnboarded);
  const router = useRouter();
  const segments = useSegments();
  // Handle alarm notifications — foreground, background tap, and cold-start
  useEffect(() => {
    function navigateToAlarm(alarmId: string) {
      router.push({
        pathname: "/alarm-ring",
        params: { alarmId },
      });
    }

    // Foreground: alarm fires while app is open → go to alarm-ring immediately
    const receivedSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        const data = notification.request.content.data;
        if (data?.type === "alarm" && data?.alarmId) {
          navigateToAlarm(data.alarmId as string);
        }
      }
    );

    // Background/killed: user taps notification → go to alarm-ring
    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        if (data?.type === "alarm" && data?.alarmId) {
          navigateToAlarm(data.alarmId as string);
        }
      }
    );

    // Cold-start: app was launched by tapping a notification while killed
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        const data = response.notification.request.content.data;
        if (data?.type === "alarm" && data?.alarmId) {
          // Small delay to let the router mount
          setTimeout(() => navigateToAlarm(data.alarmId as string), 500);
        }
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  // Sync alarm notifications on app foreground
  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === "active") {
        const alarms = useAlarmStore.getState().alarms;
        const schedules = useScheduleStore.getState().schedules;
        const exceptions = useScheduleStore.getState().exceptions;
        rescheduleAllAlarms(alarms, schedules, exceptions);
      }
    };

    const subscription = AppState.addEventListener("change", handleAppState);
    return () => subscription.remove();
  }, []);

  // Auth routing
  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "(onboarding)";

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (session && !hasOnboarded && !inOnboarding) {
      router.replace("/(onboarding)/welcome");
    } else if (session && hasOnboarded && (inAuthGroup || inOnboarding)) {
      router.replace("/(tabs)");
    }
  }, [session, loading, hasOnboarded, segments]);

  // Resolve theme: respect user setting, fallback to system
  const storedTheme = useSettingsStore((s) => s.theme);
  const resolvedScheme = storedTheme === "system" ? colorScheme : storedTheme;

  const ShlumptLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: "#92B4C7",
      background: "#B8CCDA",
      card: "#B8CCDA",
      text: "#3E3E38",
      border: "#E5E1DA",
      notification: "#B8D4E3",
    },
  };

  const ShlumptDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: "#92B4C7",
      background: "#1E1E1C",
      card: "#2A2A27",
      text: "#EDE8DF",
      border: "#3E3E38",
      notification: "#B8D4E3",
    },
  };

  const activeTheme = resolvedScheme === "dark" ? ShlumptDarkTheme : ShlumptLightTheme;

  return (
    <ThemeProvider value={activeTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="alarm/[id]"
          options={{
            headerShown: true,
            title: "Edit Alarm",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="event/[id]"
          options={{
            headerShown: true,
            title: "Event",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="alarm-ring"
          options={{
            presentation: "fullScreenModal",
            headerShown: false,
            gestureEnabled: false,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
