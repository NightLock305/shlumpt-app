import { useState, useMemo } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { DAYS_OF_WEEK, ALARM_SOUNDS } from "@/utils/constants";
import { WheelPicker } from "@/components/shared/WheelPicker";
import { SoundPickerModal } from "@/components/shared/SoundPickerModal";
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
  const [customDays, setCustomDays] = useState<DayOfWeek[]>(alarm?.custom_days ?? ["mon", "tue", "wed", "thu", "fri"]);
  const [scheduleLinked, setScheduleLinked] = useState(alarm?.schedule_linked ?? false);
  const [linkedScheduleId, setLinkedScheduleId] = useState(alarm?.linked_schedule_id ?? null);
  const [soundId, setSoundId] = useState(alarm?.sound_id ?? "default");
  const [snoozeMinutes, setSnoozeMinutes] = useState(alarm?.snooze_minutes ?? 9);
  const [vibrate, setVibrate] = useState(alarm?.vibrate ?? true);
  const [smartSkip, setSmartSkip] = useState(alarm?.smart_skip ?? true);
  const [soundPickerVisible, setSoundPickerVisible] = useState(false);

  if (!alarm || !id) {
    return (
      <View className="flex-1 bg-alabaster items-center justify-center">
        <Text className="text-stone">Alarm not found</Text>
      </View>
    );
  }

  function handleSave() {
    if (!id) return;
    updateAlarm(id, { hour, minute, label, custom_days: customDays, schedule_linked: scheduleLinked, linked_schedule_id: linkedScheduleId, sound_id: soundId, snooze_minutes: snoozeMinutes, vibrate, smart_skip: smartSkip });
    router.back();
  }

  // 12-hour display values for the wheel picker
  const displayHour = hour % 12 || 12;
  const isPM = hour >= 12;

  const hourItems = useMemo(
    () => Array.from({ length: 12 }, (_, i) => ({
      value: i + 1,
      label: String(i + 1).padStart(2, "0"),
    })),
    []
  );

  const minuteItems = useMemo(
    () => Array.from({ length: 60 }, (_, i) => ({
      value: i,
      label: String(i).padStart(2, "0"),
    })),
    []
  );

  function handleHourChange(h12: number) {
    setHour(isPM ? (h12 === 12 ? 12 : h12 + 12) : (h12 === 12 ? 0 : h12));
  }

  function toggleAMPM() {
    setHour((h) => (h + 12) % 24);
  }

  return (
    <>
      <Stack.Screen options={{
        title: "Edit Alarm",
        headerStyle: { backgroundColor: "#B8CCDA" },
        headerTintColor: "#3E3E38",
        headerShadowVisible: false,
        headerRight: () => (
          <TouchableOpacity onPress={handleSave} className="bg-baby-blue px-4 py-1.5 rounded-xl mr-1">
            <Text className="text-charcoal font-bold text-sm">Save</Text>
          </TouchableOpacity>
        ),
      }} />
      <ScrollView className="flex-1 bg-alabaster" contentContainerClassName="px-6 pt-4 pb-12">
        {/* ── Time Picker Hero (Scrollable Wheels) ── */}
        <View className="bg-creme rounded-3xl p-6 items-center mb-5 border border-linen"
          style={{ shadowColor: "#8A8680", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}>
          <View className="flex-row items-center">
            <WheelPicker
              items={hourItems}
              selectedValue={displayHour}
              onValueChange={handleHourChange}
              width={80}
            />

            <Text className="text-pebble text-5xl font-extralight mx-1">:</Text>

            <WheelPicker
              items={minuteItems}
              selectedValue={minute}
              onValueChange={setMinute}
              width={80}
            />

            <TouchableOpacity className="ml-3 bg-linen px-3 py-2 rounded-xl" onPress={toggleAMPM}>
              <Text className="text-dusty-blue font-bold text-base">{isPM ? "PM" : "AM"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Label ── */}
        <Section>
          <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2">Label</Text>
          <View className="flex-row items-center bg-alabaster rounded-xl px-4 py-3 border border-linen">
            <Ionicons name="text-outline" size={16} color="#C9C5BE" />
            <TextInput className="flex-1 text-charcoal text-base ml-3" value={label} onChangeText={setLabel} placeholder="Alarm" placeholderTextColor="#C9C5BE" keyboardAppearance="light" />
          </View>
        </Section>

        {/* ── Schedule Link ── */}
        <Section>
          <ToggleRow icon="link-outline" label="Link to Schedule" value={scheduleLinked} onToggle={setScheduleLinked} />
          {scheduleLinked && (
            <View className="mt-3">
              {schedules.length === 0 ? (
                <Text className="text-stone text-sm">No schedules yet.</Text>
              ) : schedules.map((s) => (
                <TouchableOpacity key={s.id} className={`flex-row items-center p-3 rounded-xl mb-2 ${linkedScheduleId === s.id ? "bg-baby-blue/15 border border-dusty-blue" : "bg-alabaster border border-linen"}`} onPress={() => setLinkedScheduleId(s.id)}>
                  <Ionicons name={s.type === "school" ? "school-outline" : "briefcase-outline"} size={16} color={linkedScheduleId === s.id ? "#92B4C7" : "#8A8680"} />
                  <Text className={`ml-2 text-sm ${linkedScheduleId === s.id ? "text-charcoal font-semibold" : "text-stone"}`}>{s.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Section>

        {/* ── Days (custom) ── */}
        {!scheduleLinked && (
          <Section>
            <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3">Repeat</Text>
            <View className="flex-row justify-between">
              {DAYS_OF_WEEK.map((day) => {
                const active = customDays.includes(day.key);
                return (
                  <TouchableOpacity key={day.key} className={`w-10 h-10 rounded-xl items-center justify-center ${active ? "bg-baby-blue" : "bg-alabaster border border-linen"}`} onPress={() => setCustomDays((p) => p.includes(day.key) ? p.filter((d) => d !== day.key) : [...p, day.key])}>
                    <Text className={`text-xs font-bold ${active ? "text-charcoal" : "text-pebble"}`}>{day.short}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>
        )}

        {/* ── Smart Skip ── */}
        <Section>
          <ToggleRow icon="sparkles-outline" label="Smart Skip" value={smartSkip} onToggle={setSmartSkip} />
          <Text className="text-stone text-xs mt-1.5 ml-7 leading-4">Auto-skip off days and holidays from your schedule</Text>
        </Section>

        {/* ── Sound / Vibrate / Snooze ── */}
        <View className="bg-creme rounded-2xl overflow-hidden mb-4 border border-linen">
          <TouchableOpacity className="flex-row items-center px-4 py-3.5" onPress={() => setSoundPickerVisible(true)}>
            <Ionicons name="musical-notes-outline" size={16} color="#92B4C7" />
            <Text className="text-charcoal flex-1 ml-3 text-sm">Sound</Text>
            <Text className="text-stone text-sm mr-1">{ALARM_SOUNDS.find((s) => s.id === soundId)?.name ?? "Default"}</Text>
            <Ionicons name="chevron-forward" size={14} color="#C9C5BE" />
          </TouchableOpacity>
          <View className="h-px bg-linen mx-4" />
          <View className="flex-row items-center justify-between px-4 py-3.5">
            <View className="flex-row items-center">
              <Ionicons name="phone-portrait-outline" size={16} color="#92B4C7" />
              <Text className="text-charcoal ml-3 text-sm">Vibrate</Text>
            </View>
            <Switch value={vibrate} onValueChange={setVibrate} trackColor={{ false: "#E5E1DA", true: "#B8D4E3" }} thumbColor="#F2F0EB" style={{ transform: [{ scale: 0.85 }] }} />
          </View>
          <View className="h-px bg-linen mx-4" />
          <TouchableOpacity className="flex-row items-center px-4 py-3.5" onPress={() => Alert.alert("Snooze", "Duration", [...[5, 9, 10, 15, 20, 30].map((m) => ({ text: `${m} min`, onPress: () => setSnoozeMinutes(m) })), { text: "Cancel", onPress: () => {} }])}>
            <Ionicons name="timer-outline" size={16} color="#92B4C7" />
            <Text className="text-charcoal flex-1 ml-3 text-sm">Snooze</Text>
            <Text className="text-stone text-sm mr-1">{snoozeMinutes} min</Text>
            <Ionicons name="chevron-forward" size={14} color="#C9C5BE" />
          </TouchableOpacity>
        </View>

        {/* ── Delete ── */}
        <TouchableOpacity
          className="bg-dusty-rose rounded-2xl py-4 items-center mt-4"
          onPress={() => Alert.alert("Delete Alarm", "Are you sure you want to delete this alarm?", [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => { deleteAlarm(id); router.back(); } }])}
          activeOpacity={0.8}
        >
          <View className="flex-row items-center">
            <Ionicons name="trash-outline" size={16} color="#3E3E38" />
            <Text className="text-charcoal font-bold text-sm ml-2">Delete Alarm</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <SoundPickerModal
        visible={soundPickerVisible}
        currentSoundId={soundId}
        onSelect={setSoundId}
        onClose={() => setSoundPickerVisible(false)}
      />
    </>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">{children}</View>;
}

function ToggleRow({ icon, label, value, onToggle }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: boolean; onToggle: (v: boolean) => void }) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center">
        <Ionicons name={icon} size={16} color="#92B4C7" />
        <Text className="text-charcoal font-semibold text-sm ml-2.5">{label}</Text>
      </View>
      <Switch value={value} onValueChange={onToggle} trackColor={{ false: "#E5E1DA", true: "#B8D4E3" }} thumbColor="#F2F0EB" style={{ transform: [{ scale: 0.85 }] }} />
    </View>
  );
}
