import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-alabaster justify-between px-7 pt-24 pb-12">
      {/* Top hero */}
      <View className="items-center">
        <View className="bg-baby-blue/20 w-24 h-24 rounded-full items-center justify-center mb-6">
          <Ionicons name="moon" size={48} color="#92B4C7" />
        </View>
        <Text className="text-5xl font-bold text-charcoal tracking-tight text-center">
          Shlumpt
        </Text>
        <Text className="text-lg text-stone mt-2 text-center tracking-wide">
          Sleep smarter. Wake up right.
        </Text>
        <Text className="text-sm text-pebble mt-3 text-center leading-5 px-4">
          Link your schedule and never manually set an alarm again.
        </Text>
      </View>

      {/* Feature cards */}
      <View className="mt-10 space-y-3">
        <FeatureCard
          icon="school-outline"
          color="#B8D4E3"
          bgColor="bg-baby-blue/15"
          title="Smart Schedules"
          desc="Auto-skip holidays, breaks, and off days"
        />
        <FeatureCard
          icon="calendar-outline"
          color="#C4CEBB"
          bgColor="bg-sage/15"
          title="Calendar Sync"
          desc="Detects your schedule from existing calendars"
        />
        <FeatureCard
          icon="time-outline"
          color="#C5BFCF"
          bgColor="bg-lavender/15"
          title="Late Start Aware"
          desc="Adjusts alarm times on late-start days"
        />
      </View>

      {/* CTA */}
      <TouchableOpacity
        className="bg-baby-blue py-4.5 rounded-2xl items-center flex-row justify-center mt-10"
        onPress={() => router.push("/(onboarding)/schedule-type")}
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
          Get Started
        </Text>
        <Ionicons name="arrow-forward" size={18} color="#3E3E38" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
    </View>
  );
}

function FeatureCard({
  icon,
  color,
  bgColor,
  title,
  desc,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
  title: string;
  desc: string;
}) {
  return (
    <View className={`flex-row items-center bg-creme rounded-2xl px-4 py-4 border border-linen`}>
      <View className={`${bgColor} w-11 h-11 rounded-xl items-center justify-center mr-3.5`}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-charcoal font-semibold text-sm">{title}</Text>
        <Text className="text-stone text-xs mt-0.5">{desc}</Text>
      </View>
    </View>
  );
}
