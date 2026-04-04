import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useNextAlarm } from "@/hooks/useNextAlarm";
import { formatTime, formatCountdown, formatDateShort } from "@/utils/dateHelpers";

export default function HomeScreen() {
  const router = useRouter();
  const alarms = useAlarmStore((s) => s.alarms);
  const schedules = useScheduleStore((s) => s.schedules);
  const fetchAlarms = useAlarmStore((s) => s.fetchAlarms);
  const fetchSchedules = useScheduleStore((s) => s.fetchSchedules);
  const { alarm: nextAlarm, fireTime, reason } = useNextAlarm();

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    fetchAlarms();
    fetchSchedules();
  }, []);

  // Update countdown every minute
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const enabledCount = alarms.filter((a) => a.enabled).length;

  return (
    <ScrollView
      className="flex-1 bg-surface-dark"
      contentContainerClassName="px-6 pt-4 pb-8"
    >
      {/* Greeting */}
      <Text className="text-gray-400 text-base mb-1">{getGreeting()}</Text>

      {/* Next Alarm Card */}
      <View className="bg-surface-card rounded-2xl p-6 mt-4 items-center">
        {nextAlarm && fireTime ? (
          <>
            <Text className="text-gray-500 text-sm mb-2">Next Alarm</Text>
            <Text className="text-white text-5xl font-bold mb-1">
              {formatTime(nextAlarm.hour, nextAlarm.minute)}
            </Text>
            <Text className="text-primary-400 text-base mb-1">
              {formatCountdown(fireTime)}
            </Text>
            <Text className="text-gray-500 text-sm">
              {formatDateShort(fireTime)} — {nextAlarm.label}
            </Text>
            {reason && (
              <View className="bg-surface-elevated rounded-lg px-3 py-1.5 mt-3">
                <Text className="text-gray-500 text-xs">{reason}</Text>
              </View>
            )}
          </>
        ) : (
          <>
            <Ionicons name="alarm-outline" size={48} color="#6b7280" />
            <Text className="text-gray-500 text-base mt-3">
              No upcoming alarms
            </Text>
            <TouchableOpacity
              className="bg-primary-600 px-6 py-2.5 rounded-xl mt-4"
              onPress={() => router.push("/(tabs)/alarms")}
            >
              <Text className="text-white font-medium">Create Alarm</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Quick Stats */}
      <View className="flex-row mt-6 space-x-4">
        <View className="flex-1 bg-surface-card rounded-xl p-4">
          <View className="flex-row items-center mb-2">
            <Ionicons name="alarm" size={18} color="#818cf8" />
            <Text className="text-gray-400 text-sm ml-2">Active Alarms</Text>
          </View>
          <Text className="text-white text-2xl font-bold">{enabledCount}</Text>
        </View>

        <View className="flex-1 bg-surface-card rounded-xl p-4 ml-4">
          <View className="flex-row items-center mb-2">
            <Ionicons name="calendar" size={18} color="#34d399" />
            <Text className="text-gray-400 text-sm ml-2">Schedules</Text>
          </View>
          <Text className="text-white text-2xl font-bold">
            {schedules.length}
          </Text>
        </View>
      </View>

      {/* Schedules Overview */}
      {schedules.length > 0 && (
        <View className="mt-6">
          <Text className="text-white font-semibold text-lg mb-3">
            Your Schedules
          </Text>
          {schedules.map((schedule) => (
            <TouchableOpacity
              key={schedule.id}
              className="bg-surface-card rounded-xl p-4 mb-3 flex-row items-center"
              onPress={() => router.push("/(tabs)/schedule")}
              activeOpacity={0.7}
            >
              <View className="bg-primary-600/20 w-10 h-10 rounded-full items-center justify-center mr-3">
                <Ionicons
                  name={
                    schedule.type === "school"
                      ? "school-outline"
                      : schedule.type === "work"
                      ? "briefcase-outline"
                      : "library-outline"
                  }
                  size={20}
                  color="#818cf8"
                />
              </View>
              <View className="flex-1">
                <Text className="text-white font-medium">{schedule.name}</Text>
                <Text className="text-gray-500 text-sm capitalize">
                  {schedule.type} — {schedule.active_days.length} days/week
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6b7280" />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
