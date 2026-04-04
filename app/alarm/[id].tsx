import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { DAYS_OF_WEEK, ALARM_SOUNDS } from "@/utils/constants";
import { formatTime } from "@/utils/dateHelpers";
import type { DayOfWeek } from "@/models/types";

export default function AlarmDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const alarm = useAlarmStore((s) => s.alarms.find((a) => a.id === id));
  const updateAlarm = useAlarmStore((s) => s.updateAlarm);
  const deleteAlarm = useAlarmStore((s) => s.deleteAlarm);
  const schedules = useScheduleStore((s) => s.schedules);

  const [hour, setHour] = useState(alarm?.hour ?? 7);
  const [minute, setMinute] = useState(alarm?.minute ?? 0);
  const [label, setLabel] = useState(alarm?.label ?? "Alarm");
  const [customDays, setCustomDays] = useState<DayOfWeek[]>(
    alarm?.custom_days ?? ["mon", "tue", "wed", "thu", "fri"]
  );
  const [scheduleLinked, setScheduleLinked] = useState(
    alarm?.schedule_linked ?? false
  );
  const [linkedScheduleId, setLinkedScheduleId] = useState(
    alarm?.linked_schedule_id ?? null
  );
  const [soundId, setSoundId] = useState(alarm?.sound_id ?? "default");
  const [snoozeMinutes, setSnoozeMinutes] = useState(
    alarm?.snooze_minutes ?? 9
  );
  const [vibrate, setVibrate] = useState(alarm?.vibrate ?? true);
  const [smartSkip, setSmartSkip] = useState(alarm?.smart_skip ?? true);

  if (!alarm || !id) {
    return (
      <View className="flex-1 bg-surface-dark items-center justify-center">
        <Text className="text-gray-500">Alarm not found</Text>
      </View>
    );
  }

  function handleSave() {
    if (!id) return;
    updateAlarm(id, {
      hour,
      minute,
      label,
      custom_days: customDays,
      schedule_linked: scheduleLinked,
      linked_schedule_id: linkedScheduleId,
      sound_id: soundId,
      snooze_minutes: snoozeMinutes,
      vibrate,
      smart_skip: smartSkip,
    });
    router.back();
  }

  function handleDelete() {
    if (!id) return;
    Alert.alert("Delete Alarm", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteAlarm(id);
          router.back();
        },
      },
    ]);
  }

  function toggleDay(day: DayOfWeek) {
    setCustomDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function adjustTime(field: "hour" | "minute", delta: number) {
    if (field === "hour") {
      setHour((h) => ((h + delta + 24) % 24));
    } else {
      setMinute((m) => ((m + delta + 60) % 60));
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Edit Alarm",
          headerStyle: { backgroundColor: "#0f0f23" },
          headerTintColor: "#fff",
          headerRight: () => (
            <TouchableOpacity onPress={handleSave} className="mr-2">
              <Text className="text-primary-400 font-semibold text-base">
                Save
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView
        className="flex-1 bg-surface-dark"
        contentContainerClassName="px-6 pt-6 pb-12"
      >
        {/* Time Picker */}
        <View className="bg-surface-card rounded-2xl p-6 items-center mb-6">
          <View className="flex-row items-center">
            <View className="items-center">
              <TouchableOpacity
                onPress={() => adjustTime("hour", 1)}
                className="p-2"
              >
                <Ionicons name="chevron-up" size={28} color="#6b7280" />
              </TouchableOpacity>
              <Text className="text-white text-6xl font-light w-24 text-center">
                {String(hour % 12 || 12).padStart(2, "0")}
              </Text>
              <TouchableOpacity
                onPress={() => adjustTime("hour", -1)}
                className="p-2"
              >
                <Ionicons name="chevron-down" size={28} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <Text className="text-white text-5xl font-light mx-2">:</Text>

            <View className="items-center">
              <TouchableOpacity
                onPress={() => adjustTime("minute", 1)}
                className="p-2"
              >
                <Ionicons name="chevron-up" size={28} color="#6b7280" />
              </TouchableOpacity>
              <Text className="text-white text-6xl font-light w-24 text-center">
                {String(minute).padStart(2, "0")}
              </Text>
              <TouchableOpacity
                onPress={() => adjustTime("minute", -1)}
                className="p-2"
              >
                <Ionicons name="chevron-down" size={28} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* AM/PM Toggle */}
            <TouchableOpacity
              className="ml-4 bg-surface-elevated px-3 py-2 rounded-lg"
              onPress={() => setHour((h) => (h + 12) % 24)}
            >
              <Text className="text-primary-400 font-semibold text-lg">
                {hour >= 12 ? "PM" : "AM"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Label */}
        <View className="bg-surface-card rounded-2xl p-4 mb-4">
          <Text className="text-gray-500 text-xs mb-2">Label</Text>
          <TextInput
            className="text-white text-base"
            value={label}
            onChangeText={setLabel}
            placeholder="Alarm"
            placeholderTextColor="#6b7280"
          />
        </View>

        {/* Schedule Link */}
        <View className="bg-surface-card rounded-2xl p-4 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Ionicons name="link-outline" size={18} color="#818cf8" />
              <Text className="text-white font-medium ml-2">
                Link to Schedule
              </Text>
            </View>
            <Switch
              value={scheduleLinked}
              onValueChange={setScheduleLinked}
              trackColor={{ false: "#25253e", true: "#4f46e5" }}
              thumbColor="#ffffff"
            />
          </View>

          {scheduleLinked && (
            <View className="mt-2">
              {schedules.length === 0 ? (
                <Text className="text-gray-500 text-sm">
                  No schedules available. Create one in the Schedule tab.
                </Text>
              ) : (
                schedules.map((schedule) => (
                  <TouchableOpacity
                    key={schedule.id}
                    className={`flex-row items-center p-3 rounded-xl mb-2 ${
                      linkedScheduleId === schedule.id
                        ? "bg-primary-600/20 border border-primary-500"
                        : "bg-surface-elevated"
                    }`}
                    onPress={() => setLinkedScheduleId(schedule.id)}
                  >
                    <Ionicons
                      name={
                        schedule.type === "school"
                          ? "school-outline"
                          : "briefcase-outline"
                      }
                      size={18}
                      color={
                        linkedScheduleId === schedule.id
                          ? "#818cf8"
                          : "#6b7280"
                      }
                    />
                    <Text
                      className={`ml-2 ${
                        linkedScheduleId === schedule.id
                          ? "text-white"
                          : "text-gray-400"
                      }`}
                    >
                      {schedule.name}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        </View>

        {/* Day Selector (only when not schedule linked) */}
        {!scheduleLinked && (
          <View className="bg-surface-card rounded-2xl p-4 mb-4">
            <Text className="text-gray-500 text-xs mb-3">Repeat Days</Text>
            <View className="flex-row justify-between">
              {DAYS_OF_WEEK.map((day) => (
                <TouchableOpacity
                  key={day.key}
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    customDays.includes(day.key)
                      ? "bg-primary-600"
                      : "bg-surface-elevated"
                  }`}
                  onPress={() => toggleDay(day.key)}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      customDays.includes(day.key)
                        ? "text-white"
                        : "text-gray-600"
                    }`}
                  >
                    {day.short}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Smart Skip */}
        <View className="bg-surface-card rounded-2xl p-4 mb-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-white font-medium">Smart Skip</Text>
              <Text className="text-gray-500 text-sm mt-0.5">
                Auto-skip off days, holidays, and weekends from your schedule
              </Text>
            </View>
            <Switch
              value={smartSkip}
              onValueChange={setSmartSkip}
              trackColor={{ false: "#25253e", true: "#4f46e5" }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Sound */}
        <View className="bg-surface-card rounded-2xl p-4 mb-4">
          <TouchableOpacity
            className="flex-row items-center justify-between"
            onPress={() => {
              const buttons = ALARM_SOUNDS.map((s) => ({
                text: s.name,
                onPress: () => setSoundId(s.id),
              }));
              buttons.push({ text: "Cancel", onPress: () => {} });
              Alert.alert("Alarm Sound", "Choose a sound", buttons);
            }}
          >
            <View className="flex-row items-center">
              <Ionicons
                name="musical-notes-outline"
                size={18}
                color="#818cf8"
              />
              <Text className="text-white ml-2">Sound</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-gray-500 mr-2">
                {ALARM_SOUNDS.find((s) => s.id === soundId)?.name ?? "Default"}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#6b7280" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Vibrate & Snooze */}
        <View className="bg-surface-card rounded-2xl overflow-hidden mb-6">
          <View className="flex-row items-center justify-between p-4">
            <View className="flex-row items-center">
              <Ionicons name="phone-portrait-outline" size={18} color="#818cf8" />
              <Text className="text-white ml-2">Vibrate</Text>
            </View>
            <Switch
              value={vibrate}
              onValueChange={setVibrate}
              trackColor={{ false: "#25253e", true: "#4f46e5" }}
              thumbColor="#ffffff"
            />
          </View>
          <View className="h-px bg-surface-elevated mx-4" />
          <TouchableOpacity
            className="flex-row items-center justify-between p-4"
            onPress={() => {
              const options = [5, 9, 10, 15, 20, 30];
              const buttons = options.map((m) => ({
                text: `${m} minutes`,
                onPress: () => setSnoozeMinutes(m),
              }));
              buttons.push({ text: "Cancel", onPress: () => {} });
              Alert.alert("Snooze Duration", "Choose duration", buttons);
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="timer-outline" size={18} color="#818cf8" />
              <Text className="text-white ml-2">Snooze</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-gray-500 mr-2">{snoozeMinutes} min</Text>
              <Ionicons name="chevron-forward" size={16} color="#6b7280" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Delete */}
        <TouchableOpacity
          className="bg-accent-coral/10 rounded-2xl p-4 items-center"
          onPress={handleDelete}
        >
          <Text className="text-accent-coral font-medium">Delete Alarm</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}
