import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useNextAlarm } from "@/hooks/useNextAlarm";
import { useProfile } from "@/hooks/useProfile";
import { formatTime, formatCountdown, formatDateShort } from "@/utils/dateHelpers";
import { WeekCalendar } from "@/components/home/WeekCalendar";

export default function HomeScreen() {
  const router = useRouter();
  const alarms = useAlarmStore((s) => s.alarms);
  const fetchAlarms = useAlarmStore((s) => s.fetchAlarms);
  const fetchSchedules = useScheduleStore((s) => s.fetchSchedules);
  const { alarm: nextAlarm, fireTime, reason } = useNextAlarm();
  const { profile } = useProfile();

  const [, setNow] = useState(new Date());

  useEffect(() => { fetchAlarms(); fetchSchedules(); }, []);
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const recurringCount = alarms.filter(
    (a) => a.enabled && (a.custom_days.length > 0 || a.schedule_linked)
  ).length;
  const greeting = getGreeting();
  const displayName = profile?.display_name || profile?.username || "";

  return (
    <ScrollView className="flex-1 bg-alabaster" contentContainerClassName="px-6 pt-3 pb-8">
      {/* Greeting */}
      <Text className="text-stone text-sm tracking-wide">
        {greeting}{displayName ? `, ${displayName}` : ""}
      </Text>

      {/* ── Hero: Next Alarm (tappable) ── */}
      <TouchableOpacity
        className="bg-creme rounded-3xl mt-4 overflow-hidden border border-linen"
        style={{
          shadowColor: "#8A8680",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 3,
        }}
        activeOpacity={nextAlarm ? 0.7 : 1}
        onPress={() => {
          if (nextAlarm) {
            router.push({ pathname: "/alarm/[id]", params: { id: nextAlarm.id } });
          }
        }}
        disabled={!nextAlarm}
      >
        {nextAlarm && fireTime ? (
          <View className="px-6 pt-7 pb-6 items-center">
            <Text className="text-stone text-xs uppercase tracking-widest font-semibold mb-3">
              Next Alarm
            </Text>
            <Text className="text-charcoal text-7xl font-extralight tracking-tighter">
              {formatTime(nextAlarm.hour, nextAlarm.minute)}
            </Text>
            <View className="flex-row items-center mt-3 bg-baby-blue/20 px-4 py-1.5 rounded-full">
              <Ionicons name="time-outline" size={13} color="#92B4C7" />
              <Text className="text-dusty-blue text-sm font-semibold ml-1.5">
                {formatCountdown(fireTime)}
              </Text>
            </View>
            <Text className="text-stone text-sm mt-2.5">
              {formatDateShort(fireTime)} — {nextAlarm.label}
            </Text>
            {reason && (
              <View className="bg-linen rounded-xl px-3 py-1.5 mt-3">
                <Text className="text-stone text-xs">{reason}</Text>
              </View>
            )}
          </View>
        ) : (
          <View className="px-6 py-10 items-center">
            <View className="bg-linen w-16 h-16 rounded-2xl items-center justify-center mb-4">
              <Ionicons name="alarm-outline" size={32} color="#C9C5BE" />
            </View>
            <Text className="text-stone text-base font-medium">No upcoming alarms</Text>
            <TouchableOpacity
              className="bg-baby-blue px-6 py-2.5 rounded-xl mt-4"
              onPress={() => router.push("/(tabs)/alarms")}
            >
              <Text className="text-charcoal font-bold text-sm">Create Alarm</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* ── Stats Row ── */}
      <View className="flex-row mt-5 gap-3">
        <TouchableOpacity
          className="flex-1 bg-creme rounded-2xl p-4 border border-linen"
          onPress={() => router.push("/(tabs)/alarms")}
          activeOpacity={0.7}
        >
          <View className="bg-baby-blue/15 w-9 h-9 rounded-xl items-center justify-center mb-2.5">
            <Ionicons name="alarm" size={18} color="#92B4C7" />
          </View>
          <Text className="text-charcoal text-2xl font-bold">{recurringCount}</Text>
          <Text className="text-stone text-xs mt-0.5">Recurring Alarms</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 bg-creme rounded-2xl p-4 border border-linen"
          onPress={() => router.push("/(tabs)/schedule")}
          activeOpacity={0.7}
        >
          <View className="bg-sage/15 w-9 h-9 rounded-xl items-center justify-center mb-2.5">
            <Ionicons name="calendar" size={18} color="#C4CEBB" />
          </View>
          <Text className="text-charcoal text-2xl font-bold">Calendar</Text>
          <Text className="text-stone text-xs mt-0.5">View schedules</Text>
        </TouchableOpacity>
      </View>

      {/* ── 7-Day Rolling Calendar ── */}
      <WeekCalendar />
    </ScrollView>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
