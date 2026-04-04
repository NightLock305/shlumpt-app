import { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { ScheduleType } from "@/models/types";

export default function ScheduleTypeScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<ScheduleType[]>([]);

  function toggle(type: ScheduleType) {
    setSelected((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  return (
    <View className="flex-1 bg-surface-dark px-8 pt-20">
      <Text className="text-3xl font-bold text-white mb-2">
        What's your schedule?
      </Text>
      <Text className="text-base text-gray-400 mb-10">
        Select all that apply. You can always add more later.
      </Text>

      <View className="space-y-4">
        <ScheduleOption
          icon="school-outline"
          title="Public School"
          desc="K-12 school schedule with holidays, breaks, and late starts"
          selected={selected.includes("school")}
          onPress={() => toggle("school")}
        />

        <ScheduleOption
          icon="briefcase-outline"
          title="Work"
          desc="Select your work days and mark days off"
          selected={selected.includes("work")}
          onPress={() => toggle("work")}
        />

        <ScheduleOption
          icon="library-outline"
          title="College"
          desc="Set your class days and manage your semester"
          selected={selected.includes("college")}
          onPress={() => toggle("college")}
        />
      </View>

      <View className="flex-1" />

      <TouchableOpacity
        className={`py-4 rounded-xl items-center mb-12 ${
          selected.length > 0 ? "bg-primary-600" : "bg-gray-700"
        }`}
        onPress={() =>
          router.push({
            pathname: "/(onboarding)/schedule-setup",
            params: { types: selected.join(",") },
          })
        }
        disabled={selected.length === 0}
        activeOpacity={0.8}
      >
        <Text className="text-white text-base font-semibold">Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

function ScheduleOption({
  icon,
  title,
  desc,
  selected,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      className={`flex-row items-center rounded-xl px-4 py-4 border-2 ${
        selected
          ? "bg-primary-600/10 border-primary-500"
          : "bg-surface-card border-transparent"
      }`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
          selected ? "bg-primary-600/30" : "bg-surface-elevated"
        }`}
      >
        <Ionicons
          name={icon}
          size={24}
          color={selected ? "#818cf8" : "#9ca3af"}
        />
      </View>
      <View className="flex-1">
        <Text className="text-white font-semibold text-base">{title}</Text>
        <Text className="text-gray-500 text-sm mt-0.5">{desc}</Text>
      </View>
      {selected && (
        <Ionicons name="checkmark-circle" size={24} color="#818cf8" />
      )}
    </TouchableOpacity>
  );
}
