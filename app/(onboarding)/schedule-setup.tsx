import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useSession } from "@/hooks/useSession";
import { DAYS_OF_WEEK, WEEKDAYS } from "@/utils/constants";
import type { DayOfWeek, ScheduleType } from "@/models/types";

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
    await addSchedule({
      user_id: user.id,
      type: currentType,
      name: name.trim(),
      active_days: activeDays,
      year_start: null,
      year_end: null,
    });
    setLoading(false);

    // Move to next schedule type or permissions
    if (currentIndex < scheduleTypes.length - 1) {
      setCurrentIndex((i) => i + 1);
      setName("");
      setActiveDays([...WEEKDAYS]);
    } else {
      router.push("/(onboarding)/permissions");
    }
  }

  const typeLabels: Record<ScheduleType, { title: string; placeholder: string; icon: keyof typeof Ionicons.glyphMap }> = {
    school: {
      title: "School Schedule",
      placeholder: "e.g. Lincoln High School",
      icon: "school-outline",
    },
    work: {
      title: "Work Schedule",
      placeholder: "e.g. Target, Starbucks",
      icon: "briefcase-outline",
    },
    college: {
      title: "College Schedule",
      placeholder: "e.g. State University",
      icon: "library-outline",
    },
  };

  const config = typeLabels[currentType];

  return (
    <ScrollView className="flex-1 bg-surface-dark" contentContainerClassName="px-8 pt-20 pb-12">
      {/* Progress */}
      <Text className="text-gray-500 text-sm mb-2">
        Schedule {currentIndex + 1} of {scheduleTypes.length}
      </Text>

      <View className="flex-row items-center mb-2">
        <Ionicons name={config.icon} size={28} color="#818cf8" />
        <Text className="text-3xl font-bold text-white ml-3">
          {config.title}
        </Text>
      </View>

      <Text className="text-base text-gray-400 mb-8">
        Set up your {currentType} schedule so Shlumpt knows when to wake you.
      </Text>

      {/* Name */}
      <Text className="text-gray-400 text-sm mb-1 ml-1">Name</Text>
      <TextInput
        className="bg-surface-card text-white px-4 py-3.5 rounded-xl text-base mb-6"
        placeholder={config.placeholder}
        placeholderTextColor="#6b7280"
        value={name}
        onChangeText={setName}
      />

      {/* Day Selector */}
      <Text className="text-gray-400 text-sm mb-3 ml-1">Active Days</Text>
      <View className="flex-row justify-between mb-8">
        {DAYS_OF_WEEK.map((day) => (
          <TouchableOpacity
            key={day.key}
            className={`w-11 h-11 rounded-full items-center justify-center ${
              activeDays.includes(day.key)
                ? "bg-primary-600"
                : "bg-surface-card"
            }`}
            onPress={() => toggleDay(day.key)}
            activeOpacity={0.7}
          >
            <Text
              className={`text-sm font-semibold ${
                activeDays.includes(day.key)
                  ? "text-white"
                  : "text-gray-500"
              }`}
            >
              {day.short}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick select buttons */}
      <View className="flex-row space-x-3 mb-8">
        <TouchableOpacity
          className="bg-surface-card px-4 py-2 rounded-lg"
          onPress={() => setActiveDays([...WEEKDAYS])}
        >
          <Text className="text-gray-400 text-sm">Weekdays</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-surface-card px-4 py-2 rounded-lg ml-3"
          onPress={() =>
            setActiveDays(DAYS_OF_WEEK.map((d) => d.key))
          }
        >
          <Text className="text-gray-400 text-sm">Every Day</Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View className="bg-surface-card rounded-xl p-4 mb-8 flex-row">
        <Ionicons name="information-circle-outline" size={20} color="#6b7280" />
        <Text className="text-gray-500 text-sm ml-2 flex-1">
          You can add specific off days, holidays, and late starts after setup from the Schedule tab.
        </Text>
      </View>

      {/* Save */}
      <TouchableOpacity
        className="bg-primary-600 py-4 rounded-xl items-center"
        onPress={handleSave}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Text className="text-white text-base font-semibold">
          {currentIndex < scheduleTypes.length - 1
            ? "Save & Next"
            : "Save & Continue"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
