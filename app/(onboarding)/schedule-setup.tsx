import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useSession } from "@/hooks/useSession";
import { DAYS_OF_WEEK, WEEKDAYS } from "@/utils/constants";
import type { DayOfWeek, ScheduleType } from "@/models/types";

const TYPE_CONFIG: Record<ScheduleType, { title: string; placeholder: string; icon: keyof typeof Ionicons.glyphMap; color: string; bgColor: string }> = {
  school: { title: "School Schedule", placeholder: "e.g. Lincoln High School", icon: "school-outline", color: "#B8D4E3", bgColor: "bg-baby-blue/20" },
  work: { title: "Work Schedule", placeholder: "e.g. Target, Starbucks", icon: "briefcase-outline", color: "#D9CDB7", bgColor: "bg-wheat/20" },
  college: { title: "College Schedule", placeholder: "e.g. State University", icon: "library-outline", color: "#C5BFCF", bgColor: "bg-lavender/20" },
};

export default function ScheduleSetupScreen() {
  const router = useRouter();
  const { types } = useLocalSearchParams<{ types: string }>();
  const scheduleTypes = (types?.split(",") ?? []) as ScheduleType[];
  const { user } = useSession();
  const addSchedule = useScheduleStore((s) => s.addSchedule);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [name, setName] = useState("");
  const [activeDays, setActiveDays] = useState<DayOfWeek[]>([...WEEKDAYS]);
  const [loading, setLoading] = useState(false);

  const currentType = scheduleTypes[currentIndex];
  const config = TYPE_CONFIG[currentType];

  function toggleDay(day: DayOfWeek) {
    setActiveDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a name for this schedule");
      return;
    }
    if (!user) return;
    setLoading(true);
    await addSchedule({ user_id: user.id, type: currentType, name: name.trim(), active_days: activeDays, year_start: null, year_end: null });
    setLoading(false);
    if (currentIndex < scheduleTypes.length - 1) {
      setCurrentIndex((i) => i + 1);
      setName("");
      setActiveDays([...WEEKDAYS]);
    } else {
      router.push("/(onboarding)/permissions");
    }
  }

  return (
    <ScrollView className="flex-1 bg-alabaster" contentContainerClassName="px-7 pt-20 pb-12">
      <Text className="text-sm text-dusty-blue font-semibold uppercase tracking-widest mb-2">
        Step 2 of 3 — {currentIndex + 1}/{scheduleTypes.length}
      </Text>

      <View className="flex-row items-center mb-2">
        <View className={`${config.bgColor} w-10 h-10 rounded-xl items-center justify-center mr-3`}>
          <Ionicons name={config.icon} size={22} color={config.color} />
        </View>
        <Text className="text-3xl font-bold text-charcoal tracking-tight">
          {config.title}
        </Text>
      </View>

      <Text className="text-base text-stone mb-8">
        Tell Shlumpt when to wake you for {currentType}.
      </Text>

      {/* Name Input */}
      <View className="bg-creme rounded-2xl px-4 py-4 border border-linen mb-6">
        <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2">
          Name
        </Text>
        <View className="flex-row items-center bg-alabaster rounded-xl px-4 py-3 border border-linen">
          <Ionicons name="text-outline" size={16} color="#C9C5BE" />
          <TextInput
            className="flex-1 text-charcoal text-base ml-3"
            placeholder={config.placeholder}
            placeholderTextColor="#C9C5BE"
            value={name}
            onChangeText={setName}
            keyboardAppearance="light"
          />
        </View>
      </View>

      {/* Day Selector */}
      <View className="bg-creme rounded-2xl px-4 py-4 border border-linen mb-6">
        <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3">
          Active Days
        </Text>
        <View className="flex-row justify-between mb-4">
          {DAYS_OF_WEEK.map((day) => {
            const active = activeDays.includes(day.key);
            return (
              <TouchableOpacity
                key={day.key}
                className={`w-11 h-11 rounded-xl items-center justify-center ${
                  active ? "bg-baby-blue" : "bg-alabaster border border-linen"
                }`}
                onPress={() => toggleDay(day.key)}
                activeOpacity={0.7}
              >
                <Text className={`text-sm font-bold ${active ? "text-charcoal" : "text-pebble"}`}>
                  {day.short}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View className="flex-row">
          <TouchableOpacity
            className="bg-alabaster px-4 py-2 rounded-xl border border-linen mr-2"
            onPress={() => setActiveDays([...WEEKDAYS])}
          >
            <Text className="text-stone text-xs font-semibold">Weekdays</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-alabaster px-4 py-2 rounded-xl border border-linen"
            onPress={() => setActiveDays(DAYS_OF_WEEK.map((d) => d.key))}
          >
            <Text className="text-stone text-xs font-semibold">Every Day</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hint */}
      <View className="flex-row bg-creme rounded-2xl p-4 mb-8 border border-linen items-start">
        <Ionicons name="bulb-outline" size={18} color="#D9CDB7" />
        <Text className="text-stone text-sm ml-2.5 flex-1 leading-5">
          You can add specific off days, holidays, and late starts later from the Schedule tab.
        </Text>
      </View>

      {/* Save */}
      <TouchableOpacity
        className="bg-baby-blue py-4.5 rounded-2xl items-center"
        onPress={handleSave}
        disabled={loading}
        activeOpacity={0.75}
        style={{
          shadowColor: "#92B4C7",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 12,
          elevation: 6,
        }}
      >
        <Text className="text-charcoal text-base font-bold tracking-wide">
          {currentIndex < scheduleTypes.length - 1 ? "Save & Next" : "Save & Continue"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
