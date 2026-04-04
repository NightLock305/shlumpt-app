import { View, TouchableOpacity, Text } from "react-native";
import { DAYS_OF_WEEK } from "@/utils/constants";
import type { DayOfWeek } from "@/models/types";

interface DaySelectorProps {
  selectedDays: DayOfWeek[];
  onToggle: (day: DayOfWeek) => void;
  size?: "sm" | "md";
}

export default function DaySelector({
  selectedDays,
  onToggle,
  size = "md",
}: DaySelectorProps) {
  const pillSize = size === "sm" ? "w-8 h-8" : "w-10 h-10";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <View className="flex-row justify-between">
      {DAYS_OF_WEEK.map((day) => {
        const active = selectedDays.includes(day.key);
        return (
          <TouchableOpacity
            key={day.key}
            className={`${pillSize} rounded-full items-center justify-center ${
              active ? "bg-primary-600" : "bg-surface-elevated"
            }`}
            onPress={() => onToggle(day.key)}
            activeOpacity={0.7}
          >
            <Text
              className={`${textSize} font-semibold ${
                active ? "text-white" : "text-gray-600"
              }`}
            >
              {day.short}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
