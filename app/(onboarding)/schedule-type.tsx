import { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { ScheduleType } from "@/models/types";

const OPTIONS: {
  type: ScheduleType;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  color: string;
  bgColor: string;
}[] = [
  {
    type: "school",
    icon: "school-outline",
    title: "Public School",
    desc: "K-12 with holidays, breaks & late starts",
    color: "#B8D4E3",
    bgColor: "bg-baby-blue/20",
  },
  {
    type: "work",
    icon: "briefcase-outline",
    title: "Work",
    desc: "Pick your shifts and mark days off",
    color: "#D9CDB7",
    bgColor: "bg-wheat/20",
  },
  {
    type: "college",
    icon: "library-outline",
    title: "College",
    desc: "Class days and semester schedules",
    color: "#C5BFCF",
    bgColor: "bg-lavender/20",
  },
];

export default function ScheduleTypeScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<ScheduleType[]>([]);

  function toggle(type: ScheduleType) {
    setSelected((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  return (
    <View className="flex-1 bg-alabaster px-7 pt-20 pb-12 justify-between">
      <View>
        <Text className="text-sm text-dusty-blue font-semibold uppercase tracking-widest mb-2">
          Step 1 of 3
        </Text>
        <Text className="text-3xl font-bold text-charcoal tracking-tight">
          What's your schedule?
        </Text>
        <Text className="text-base text-stone mt-2">
          Select all that apply.
        </Text>

        <View className="mt-8 space-y-3">
          {OPTIONS.map((opt) => {
            const active = selected.includes(opt.type);
            return (
              <TouchableOpacity
                key={opt.type}
                className={`flex-row items-center rounded-2xl px-4 py-4 border-2 ${
                  active ? "bg-creme border-dusty-blue" : "bg-creme border-linen"
                }`}
                onPress={() => toggle(opt.type)}
                activeOpacity={0.7}
              >
                <View className={`w-12 h-12 rounded-xl items-center justify-center mr-4 ${opt.bgColor}`}>
                  <Ionicons name={opt.icon} size={24} color={opt.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-charcoal font-semibold text-base">{opt.title}</Text>
                  <Text className="text-stone text-sm mt-0.5">{opt.desc}</Text>
                </View>
                <View
                  className={`w-6 h-6 rounded-full items-center justify-center ${
                    active ? "bg-dusty-blue" : "border-2 border-pebble"
                  }`}
                >
                  {active && <Ionicons name="checkmark" size={14} color="#F2F0EB" />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick-select shortcuts */}
        <View className="flex-row mt-4 gap-3">
          <TouchableOpacity
            className={`flex-1 py-3 rounded-xl items-center border-2 ${
              selected.length === OPTIONS.length ? "bg-creme border-dusty-blue" : "bg-creme border-linen"
            }`}
            onPress={() => setSelected(OPTIONS.map((o) => o.type))}
          >
            <Text className={`font-semibold text-sm ${
              selected.length === OPTIONS.length ? "text-charcoal" : "text-stone"
            }`}>Both / All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 py-3 rounded-xl items-center bg-creme border-2 border-linen"
            onPress={() => {
              setSelected([]);
              router.push("/(onboarding)/permissions");
            }}
          >
            <Text className="text-stone font-semibold text-sm">None — Skip</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        className={`py-4.5 rounded-2xl items-center mt-8 ${
          selected.length > 0 ? "bg-baby-blue" : "bg-linen"
        }`}
        onPress={() =>
          router.push({
            pathname: "/(onboarding)/schedule-setup",
            params: { types: selected.join(",") },
          })
        }
        disabled={selected.length === 0}
        activeOpacity={0.75}
        style={selected.length > 0 ? {
          shadowColor: "#92B4C7",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 12,
          elevation: 6,
        } : undefined}
      >
        <Text className={`text-base font-bold tracking-wide ${
          selected.length > 0 ? "text-charcoal" : "text-pebble"
        }`}>
          Continue
        </Text>
      </TouchableOpacity>
    </View>
  );
}
