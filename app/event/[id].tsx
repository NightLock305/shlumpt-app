import { useState, useMemo } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { format, addHours } from "date-fns";
import { useCalendarStore } from "@/stores/useCalendarStore";
import { useSession } from "@/hooks/useSession";
import { WheelPicker } from "@/components/shared/WheelPicker";

const COLOR_OPTIONS = [
  { id: "personal", label: "Personal", color: "#A8B8BF" },
  { id: "lecture", label: "Class", color: "#B8D4E3" },
  { id: "lab", label: "Lab", color: "#BACDB0" },
  { id: "exam", label: "Exam", color: "#D4A9A0" },
  { id: "study", label: "Study", color: "#C5BFCF" },
  { id: "office", label: "Work", color: "#C7BDA8" },
];

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useSession();
  const isNew = id === "new";

  const existingEvent = useCalendarStore((s) =>
    isNew ? undefined : s.events.find((e) => e.id === id)
  );
  const addEvent = useCalendarStore((s) => s.addEvent);
  const updateEvent = useCalendarStore((s) => s.updateEvent);
  const deleteEvent = useCalendarStore((s) => s.deleteEvent);

  const defaultStart = addHours(new Date(), 1);
  defaultStart.setMinutes(0, 0, 0);
  const defaultEnd = addHours(defaultStart, 1);

  const [title, setTitle] = useState(existingEvent?.title ?? "");
  const [startHour, setStartHour] = useState(
    existingEvent ? new Date(existingEvent.start_time).getHours() : defaultStart.getHours()
  );
  const [startMinute, setStartMinute] = useState(
    existingEvent ? new Date(existingEvent.start_time).getMinutes() : 0
  );
  const [endHour, setEndHour] = useState(
    existingEvent ? new Date(existingEvent.end_time).getHours() : defaultEnd.getHours()
  );
  const [endMinute, setEndMinute] = useState(
    existingEvent ? new Date(existingEvent.end_time).getMinutes() : 0
  );
  const [isAllDay, setIsAllDay] = useState(existingEvent?.is_all_day ?? false);
  const [colorCategory, setColorCategory] = useState(existingEvent?.color_category ?? "personal");
  const [alarmEnabled, setAlarmEnabled] = useState(existingEvent?.alarm_enabled ?? false);
  const [alarmOffset, setAlarmOffset] = useState(existingEvent?.alarm_offset_minutes ?? 15);
  const [isFavorited, setIsFavorited] = useState(existingEvent?.is_favorited ?? false);

  const displayStartHour = startHour % 12 || 12;
  const isStartPM = startHour >= 12;
  const displayEndHour = endHour % 12 || 12;
  const isEndPM = endHour >= 12;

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

  function toH24(h12: number, pm: boolean): number {
    return pm ? (h12 === 12 ? 12 : h12 + 12) : (h12 === 12 ? 0 : h12);
  }

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Title Required", "Please enter an event title.");
      return;
    }
    if (!user) return;

    const now = new Date();
    const startDate = existingEvent ? new Date(existingEvent.start_time) : now;
    startDate.setHours(startHour, startMinute, 0, 0);
    const endDate = existingEvent ? new Date(existingEvent.end_time) : now;
    endDate.setHours(endHour, endMinute, 0, 0);

    if (isNew) {
      await addEvent({
        user_id: user.id,
        title: title.trim(),
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        is_all_day: isAllDay,
        color_category: colorCategory,
        alarm_enabled: alarmEnabled,
        alarm_offset_minutes: alarmOffset,
        is_favorited: isFavorited,
      });
    } else if (id) {
      await updateEvent(id, {
        title: title.trim(),
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        is_all_day: isAllDay,
        color_category: colorCategory,
        alarm_enabled: alarmEnabled,
        alarm_offset_minutes: alarmOffset,
        is_favorited: isFavorited,
      });
    }

    router.back();
  }

  function handleDelete() {
    if (isNew || !id) return;
    Alert.alert("Delete Event", `Delete "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => { deleteEvent(id); router.back(); } },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{
        title: isNew ? "New Event" : "Edit Event",
        headerStyle: { backgroundColor: "#B8CCDA" },
        headerTintColor: "#3E3E38",
        headerShadowVisible: false,
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Text className="text-dusty-blue text-base font-semibold">Cancel</Text>
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={handleSave} className="bg-baby-blue px-4 py-1.5 rounded-xl mr-1">
            <Text className="text-charcoal font-bold text-sm">Save</Text>
          </TouchableOpacity>
        ),
      }} />
      <ScrollView className="flex-1 bg-alabaster" contentContainerClassName="px-6 pt-4 pb-12">
        {/* Title */}
        <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
          <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2">Title</Text>
          <View className="flex-row items-center bg-alabaster rounded-xl px-4 py-3 border border-linen">
            <Ionicons name="text-outline" size={16} color="#C9C5BE" />
            <TextInput
              className="flex-1 text-charcoal text-base ml-3"
              value={title}
              onChangeText={setTitle}
              placeholder="Event name"
              placeholderTextColor="#C9C5BE"
              keyboardAppearance="light"
            />
          </View>
        </View>

        {/* All Day Toggle */}
        <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Ionicons name="sunny-outline" size={16} color="#92B4C7" />
              <Text className="text-charcoal font-semibold text-sm ml-2.5">All Day</Text>
            </View>
            <Switch
              value={isAllDay}
              onValueChange={setIsAllDay}
              trackColor={{ false: "#E5E1DA", true: "#B8D4E3" }}
              thumbColor="#F2F0EB"
              style={{ transform: [{ scale: 0.85 }] }}
            />
          </View>
        </View>

        {/* Time Pickers */}
        {!isAllDay && (
          <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
            <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3">Start Time</Text>
            <View className="flex-row items-center justify-center mb-4">
              <WheelPicker
                items={hourItems}
                selectedValue={displayStartHour}
                onValueChange={(h) => setStartHour(toH24(h, isStartPM))}
                width={64}
              />
              <Text className="text-pebble text-3xl font-extralight mx-1">:</Text>
              <WheelPicker
                items={minuteItems}
                selectedValue={startMinute}
                onValueChange={setStartMinute}
                width={64}
              />
              <TouchableOpacity
                className="ml-2 bg-linen px-2.5 py-1.5 rounded-lg"
                onPress={() => setStartHour((h) => (h + 12) % 24)}
              >
                <Text className="text-dusty-blue font-bold text-sm">{isStartPM ? "PM" : "AM"}</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3">End Time</Text>
            <View className="flex-row items-center justify-center">
              <WheelPicker
                items={hourItems}
                selectedValue={displayEndHour}
                onValueChange={(h) => setEndHour(toH24(h, isEndPM))}
                width={64}
              />
              <Text className="text-pebble text-3xl font-extralight mx-1">:</Text>
              <WheelPicker
                items={minuteItems}
                selectedValue={endMinute}
                onValueChange={setEndMinute}
                width={64}
              />
              <TouchableOpacity
                className="ml-2 bg-linen px-2.5 py-1.5 rounded-lg"
                onPress={() => setEndHour((h) => (h + 12) % 24)}
              >
                <Text className="text-dusty-blue font-bold text-sm">{isEndPM ? "PM" : "AM"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Color Category */}
        <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
          <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3">Category</Text>
          <View className="flex-row flex-wrap gap-2">
            {COLOR_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                className={`flex-row items-center px-3 py-2 rounded-xl border-2 ${
                  colorCategory === opt.id ? "border-dusty-blue" : "border-linen"
                }`}
                onPress={() => setColorCategory(opt.id)}
              >
                <View
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: opt.color }}
                />
                <Text className={`text-sm ${colorCategory === opt.id ? "text-charcoal font-semibold" : "text-stone"}`}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Alarm */}
        <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Ionicons name="alarm-outline" size={16} color="#92B4C7" />
              <Text className="text-charcoal font-semibold text-sm ml-2.5">Ring Alarm</Text>
            </View>
            <Switch
              value={alarmEnabled}
              onValueChange={setAlarmEnabled}
              trackColor={{ false: "#E5E1DA", true: "#B8D4E3" }}
              thumbColor="#F2F0EB"
              style={{ transform: [{ scale: 0.85 }] }}
            />
          </View>
          {alarmEnabled && (
            <TouchableOpacity
              className="mt-3 flex-row items-center"
              onPress={() =>
                Alert.alert("Alert Before", "How early?", [
                  ...[5, 10, 15, 30, 60].map((m) => ({
                    text: m >= 60 ? `${m / 60} hour` : `${m} min`,
                    onPress: () => setAlarmOffset(m),
                  })),
                  { text: "Cancel" },
                ])
              }
            >
              <Ionicons name="time-outline" size={14} color="#8A8680" />
              <Text className="text-stone text-sm ml-2">
                {alarmOffset >= 60 ? `${alarmOffset / 60} hour` : `${alarmOffset} min`} before
              </Text>
              <Ionicons name="chevron-forward" size={12} color="#C9C5BE" className="ml-1" />
            </TouchableOpacity>
          )}
        </View>

        {/* Favorite */}
        <View className="bg-creme rounded-2xl p-4 mb-4 border border-linen">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Ionicons name={isFavorited ? "star" : "star-outline"} size={16} color="#D9CDB7" />
              <Text className="text-charcoal font-semibold text-sm ml-2.5">Favorite</Text>
            </View>
            <Switch
              value={isFavorited}
              onValueChange={setIsFavorited}
              trackColor={{ false: "#E5E1DA", true: "#D9CDB7" }}
              thumbColor="#F2F0EB"
              style={{ transform: [{ scale: 0.85 }] }}
            />
          </View>
          <Text className="text-stone text-xs mt-1.5 ml-7 leading-4">
            Favorited events appear on the home screen widget
          </Text>
        </View>

        {/* Delete */}
        {!isNew && (
          <TouchableOpacity
            className="bg-blush/15 rounded-2xl py-3.5 items-center border border-blush/30 mt-2"
            onPress={handleDelete}
          >
            <Text className="text-dusty-rose font-semibold text-sm">Delete Event</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </>
  );
}
