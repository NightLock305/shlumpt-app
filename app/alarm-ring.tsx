import { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import type { AudioPlayer } from "expo-audio";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { formatTime } from "@/utils/dateHelpers";
import { createAlarmPlayer } from "@/services/audio";

export default function AlarmRingScreen() {
  const router = useRouter();
  const { alarmId } = useLocalSearchParams<{ alarmId: string }>();
  const alarm = useAlarmStore((s) => s.alarms.find((a) => a.id === alarmId));
  const playerRef = useRef<AudioPlayer | null>(null);

  const isSilent = alarm?.sound_id === "none";

  useEffect(() => {
    const hapticInterval = setInterval(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }, 2000);

    if (!isSilent) {
      createAlarmPlayer().then((player) => {
        playerRef.current = player;
      }).catch((err) => {
        console.warn("Alarm audio failed:", err);
      });
    }

    return () => {
      clearInterval(hapticInterval);
      if (playerRef.current) {
        try {
          playerRef.current.pause();
          playerRef.current.remove();
        } catch {}
        playerRef.current = null;
      }
    };
  }, [isSilent]);

  function handleDismiss() {
    if (playerRef.current) {
      try { playerRef.current.pause(); playerRef.current.remove(); } catch {}
      playerRef.current = null;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  function handleSnooze() {
    if (playerRef.current) {
      try { playerRef.current.pause(); playerRef.current.remove(); } catch {}
      playerRef.current = null;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.back();
  }

  const now = new Date();
  const displayHour = alarm?.hour ?? now.getHours();
  const displayMinute = alarm?.minute ?? now.getMinutes();

  return (
    <View className="flex-1 bg-alabaster items-center justify-center px-8">
      <View className="bg-creme px-5 py-2 rounded-full border border-linen mb-6">
        <Text className="text-stone text-sm font-semibold tracking-wide">
          {alarm?.label ?? "Alarm"}
        </Text>
      </View>

      <Text className="text-charcoal text-8xl font-extralight tracking-tighter">
        {formatTime(displayHour, displayMinute)}
      </Text>

      <Text className="text-stone text-base mt-3 mb-20 tracking-wide">
        Time to wake up!
      </Text>

      <TouchableOpacity
        className="bg-dusty-rose w-28 h-28 rounded-full items-center justify-center mb-6"
        onPress={handleDismiss}
        activeOpacity={0.8}
        style={{
          shadowColor: "#D4A9A0",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.3,
          shadowRadius: 20,
          elevation: 10,
        }}
      >
        <Ionicons name="close" size={36} color="#3E3E38" />
        <Text className="text-charcoal text-[10px] font-bold mt-1 uppercase tracking-wider">
          Dismiss
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="bg-creme px-8 py-4 rounded-2xl flex-row items-center border border-linen"
        onPress={handleSnooze}
        activeOpacity={0.7}
      >
        <Ionicons name="timer-outline" size={18} color="#92B4C7" />
        <Text className="text-charcoal font-semibold text-sm ml-2">
          Snooze {alarm?.snooze_minutes ?? 9} min
        </Text>
      </TouchableOpacity>
    </View>
  );
}
