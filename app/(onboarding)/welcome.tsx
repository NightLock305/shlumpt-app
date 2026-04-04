import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-surface-dark justify-center items-center px-8">
      {/* Icon */}
      <View className="bg-primary-600/20 w-28 h-28 rounded-full items-center justify-center mb-8">
        <Ionicons name="alarm" size={56} color="#818cf8" />
      </View>

      {/* Title */}
      <Text className="text-5xl font-bold text-white mb-3 text-center">
        Shlumpt
      </Text>
      <Text className="text-xl text-gray-400 text-center mb-4">
        Sleep smarter. Wake up right.
      </Text>

      {/* Description */}
      <Text className="text-base text-gray-500 text-center mb-12 leading-6">
        Link your school or work schedule and never worry about setting your alarm again.
        Shlumpt auto-adjusts for days off, late starts, and weekends.
      </Text>

      {/* Features */}
      <View className="w-full space-y-4 mb-12">
        <FeatureRow
          icon="school-outline"
          title="School & Work Schedules"
          desc="Auto-skip holidays and off days"
        />
        <FeatureRow
          icon="calendar-outline"
          title="Calendar Sync"
          desc="Links to your existing calendar"
        />
        <FeatureRow
          icon="notifications-outline"
          title="Smart Alarms"
          desc="Adjusts for late starts automatically"
        />
      </View>

      {/* CTA */}
      <TouchableOpacity
        className="bg-primary-600 w-full py-4 rounded-xl items-center"
        onPress={() => router.push("/(onboarding)/schedule-type")}
        activeOpacity={0.8}
      >
        <Text className="text-white text-lg font-semibold">Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

function FeatureRow({
  icon,
  title,
  desc,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
}) {
  return (
    <View className="flex-row items-center bg-surface-card rounded-xl px-4 py-3.5">
      <View className="bg-primary-600/20 w-10 h-10 rounded-full items-center justify-center mr-3">
        <Ionicons name={icon} size={20} color="#818cf8" />
      </View>
      <View className="flex-1">
        <Text className="text-white font-medium text-sm">{title}</Text>
        <Text className="text-gray-500 text-xs">{desc}</Text>
      </View>
    </View>
  );
}
