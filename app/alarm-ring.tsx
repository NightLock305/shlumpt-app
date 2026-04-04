import { useEffect } from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { formatTime } from "@/utils/dateHelpers";
import { playAlarmSound, stopAlarmSound } from "@/services/audio";
import { configureAudio } from "@/services/audio";

const { width } = Dimensions.get("window");

export default function AlarmRingScreen() {
  const router = useRouter();
  const { alarmId } = useLocalSearchParams<{ alarmId: string }>();
  const alarm = useAlarmStore((s) =>
    s.alarms.find((a) => a.id === alarmId)
  );

  useEffect(() => {
    configureAudio();
    // Start haptic pattern
    const hapticInterval = setInterval(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }, 2000);

    // Try to play sound (may fail if no audio file bundled yet)
    playAlarmSound(alarm?.sound_id).catch(() => {
      console.log("Alarm sound not available yet");
    });

    return () => {
      clearInterval(hapticInterval);
      stopAlarmSound();
    };
  }, []);

  function handleDismiss() {
    stopAlarmSound();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  function handleSnooze() {
    stopAlarmSound();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // TODO: reschedule notification for snooze_minutes later
    router.back();
  }

  const now = new Date();
  const displayHour = alarm?.hour ?? now.getHours();
  const displayMinute = alarm?.minute ?? now.getMinutes();

  return (
    <View className="flex-1 bg-surface-dark items-center justify-center">
      {/* Time */}
      <Text className="text-gray-500 text-lg mb-4">
        {alarm?.label ?? "Alarm"}
      </Text>
      <Text className="text-white text-8xl font-extralight mb-2">
        {formatTime(displayHour, displayMinute)}
      </Text>
      <Text className="text-gray-500 text-base mb-16">Time to wake up!</Text>

      {/* Dismiss Button */}
      <TouchableOpacity
        className="bg-accent-coral w-28 h-28 rounded-full items-center justify-center mb-8"
        onPress={handleDismiss}
        activeOpacity={0.8}
        style={{
          shadowColor: "#fb7185",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          elevation: 12,
        }}
      >
        <Ionicons name="close" size={40} color="white" />
        <Text className="text-white text-xs mt-1">Dismiss</Text>
      </TouchableOpacity>

      {/* Snooze Button */}
      <TouchableOpacity
        className="bg-surface-card px-8 py-4 rounded-2xl flex-row items-center"
        onPress={handleSnooze}
        activeOpacity={0.7}
      >
        <Ionicons name="timer-outline" size={20} color="#818cf8" />
        <Text className="text-white font-medium ml-2">
          Snooze {alarm?.snooze_minutes ?? 9} min
        </Text>
      </TouchableOpacity>
    </View>
  );
}
