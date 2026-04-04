import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePermissions } from "@/hooks/usePermissions";
import { useSettingsStore } from "@/stores/useSettingsStore";

export default function PermissionsScreen() {
  const router = useRouter();
  const {
    notifications,
    calendar,
    requestNotifications,
    requestCalendar,
  } = usePermissions();
  const setHasOnboarded = useSettingsStore((s) => s.setHasOnboarded);

  function handleFinish() {
    setHasOnboarded(true);
    router.replace("/(tabs)");
  }

  return (
    <View className="flex-1 bg-surface-dark px-8 pt-20">
      <Text className="text-3xl font-bold text-white mb-2">
        Almost there!
      </Text>
      <Text className="text-base text-gray-400 mb-10">
        Shlumpt needs a couple of permissions to work its magic.
      </Text>

      {/* Notifications */}
      <PermissionCard
        icon="notifications-outline"
        title="Notifications"
        desc="Required for alarms to wake you up"
        granted={notifications}
        required
        onRequest={requestNotifications}
      />

      {/* Calendar */}
      <PermissionCard
        icon="calendar-outline"
        title="Calendar Access"
        desc="Optional — auto-detect off days from your calendar"
        granted={calendar}
        required={false}
        onRequest={requestCalendar}
      />

      <View className="flex-1" />

      <TouchableOpacity
        className={`py-4 rounded-xl items-center mb-12 ${
          notifications ? "bg-primary-600" : "bg-gray-700"
        }`}
        onPress={handleFinish}
        disabled={!notifications}
        activeOpacity={0.8}
      >
        <Text className="text-white text-base font-semibold">
          {notifications ? "Let's Go!" : "Grant Notifications to Continue"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function PermissionCard({
  icon,
  title,
  desc,
  granted,
  required,
  onRequest,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  granted: boolean;
  required: boolean;
  onRequest: () => Promise<boolean>;
}) {
  return (
    <View className="bg-surface-card rounded-xl p-4 mb-4 flex-row items-center">
      <View
        className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
          granted ? "bg-accent-mint/20" : "bg-surface-elevated"
        }`}
      >
        <Ionicons
          name={granted ? "checkmark-circle" : icon}
          size={24}
          color={granted ? "#34d399" : "#9ca3af"}
        />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center">
          <Text className="text-white font-semibold">{title}</Text>
          {required && (
            <Text className="text-accent-coral text-xs ml-2">Required</Text>
          )}
        </View>
        <Text className="text-gray-500 text-sm mt-0.5">{desc}</Text>
      </View>
      {!granted && (
        <TouchableOpacity
          className="bg-primary-600 px-4 py-2 rounded-lg"
          onPress={onRequest}
        >
          <Text className="text-white text-sm font-medium">Allow</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
