import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { usePermissions } from "@/hooks/usePermissions";
import { useSession } from "@/hooks/useSession";
import { ALARM_SOUNDS } from "@/utils/constants";

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useSession();
  const {
    defaultSoundId,
    defaultSnoozeMinutes,
    theme,
    calendarLinks,
    setDefaultSound,
    setDefaultSnooze,
    setTheme,
  } = useSettingsStore();
  const { notifications, calendar, requestCalendar } = usePermissions();

  const currentSound = ALARM_SOUNDS.find((s) => s.id === defaultSoundId);

  function handleSoundPicker() {
    const buttons = ALARM_SOUNDS.map((sound) => ({
      text: sound.name + (sound.id === defaultSoundId ? " (current)" : ""),
      onPress: () => setDefaultSound(sound.id),
    }));
    buttons.push({ text: "Cancel", onPress: () => {} });
    Alert.alert("Default Alarm Sound", "Choose a sound", buttons);
  }

  function handleSnoozePicker() {
    const options = [5, 9, 10, 15, 20, 30];
    const buttons = options.map((min) => ({
      text: `${min} minutes${min === defaultSnoozeMinutes ? " (current)" : ""}`,
      onPress: () => setDefaultSnooze(min),
    }));
    buttons.push({ text: "Cancel", onPress: () => {} });
    Alert.alert("Default Snooze Duration", "Choose duration", buttons);
  }

  function handleThemePicker() {
    Alert.alert("Theme", "Choose appearance", [
      { text: "System", onPress: () => setTheme("system") },
      { text: "Light", onPress: () => setTheme("light") },
      { text: "Dark", onPress: () => setTheme("dark") },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function handleSignOut() {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
        },
      },
    ]);
  }

  return (
    <ScrollView
      className="flex-1 bg-surface-dark"
      contentContainerClassName="px-6 pt-4 pb-8"
    >
      {/* Alarm Defaults */}
      <Text className="text-gray-500 text-xs uppercase tracking-wider mb-2 ml-1">
        Alarm Defaults
      </Text>
      <View className="bg-surface-card rounded-2xl overflow-hidden mb-6">
        <SettingsRow
          icon="musical-notes-outline"
          label="Default Sound"
          value={currentSound?.name ?? "Default"}
          onPress={handleSoundPicker}
        />
        <Divider />
        <SettingsRow
          icon="timer-outline"
          label="Snooze Duration"
          value={`${defaultSnoozeMinutes} min`}
          onPress={handleSnoozePicker}
        />
      </View>

      {/* Permissions */}
      <Text className="text-gray-500 text-xs uppercase tracking-wider mb-2 ml-1">
        Permissions
      </Text>
      <View className="bg-surface-card rounded-2xl overflow-hidden mb-6">
        <View className="flex-row items-center px-4 py-3.5">
          <Ionicons name="notifications-outline" size={20} color="#818cf8" />
          <Text className="text-white flex-1 ml-3">Notifications</Text>
          <View
            className={`px-2.5 py-1 rounded-full ${
              notifications ? "bg-accent-mint/20" : "bg-accent-coral/20"
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                notifications ? "text-accent-mint" : "text-accent-coral"
              }`}
            >
              {notifications ? "Granted" : "Denied"}
            </Text>
          </View>
        </View>
        <Divider />
        <TouchableOpacity
          className="flex-row items-center px-4 py-3.5"
          onPress={!calendar ? requestCalendar : undefined}
          activeOpacity={calendar ? 1 : 0.7}
        >
          <Ionicons name="calendar-outline" size={20} color="#818cf8" />
          <Text className="text-white flex-1 ml-3">Calendar</Text>
          <View
            className={`px-2.5 py-1 rounded-full ${
              calendar ? "bg-accent-mint/20" : "bg-accent-amber/20"
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                calendar ? "text-accent-mint" : "text-accent-amber"
              }`}
            >
              {calendar ? "Granted" : "Not Set"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Appearance */}
      <Text className="text-gray-500 text-xs uppercase tracking-wider mb-2 ml-1">
        Appearance
      </Text>
      <View className="bg-surface-card rounded-2xl overflow-hidden mb-6">
        <SettingsRow
          icon="color-palette-outline"
          label="Theme"
          value={theme.charAt(0).toUpperCase() + theme.slice(1)}
          onPress={handleThemePicker}
        />
      </View>

      {/* Account */}
      <Text className="text-gray-500 text-xs uppercase tracking-wider mb-2 ml-1">
        Account
      </Text>
      <View className="bg-surface-card rounded-2xl overflow-hidden mb-6">
        <View className="px-4 py-3.5">
          <Text className="text-gray-400 text-sm">Signed in as</Text>
          <Text className="text-white text-sm mt-0.5">
            {user?.email ?? "Unknown"}
          </Text>
        </View>
        <Divider />
        <TouchableOpacity
          className="px-4 py-3.5 flex-row items-center"
          onPress={handleSignOut}
        >
          <Ionicons name="log-out-outline" size={20} color="#fb7185" />
          <Text className="text-accent-coral ml-3 font-medium">Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* About */}
      <View className="items-center mt-4">
        <Text className="text-gray-600 text-sm">Shlumpt v1.0.0</Text>
        <Text className="text-gray-700 text-xs mt-1">Butler Enterprises</Text>
      </View>
    </ScrollView>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      className="flex-row items-center px-4 py-3.5"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={20} color="#818cf8" />
      <Text className="text-white flex-1 ml-3">{label}</Text>
      <Text className="text-gray-500 mr-2">{value}</Text>
      <Ionicons name="chevron-forward" size={16} color="#6b7280" />
    </TouchableOpacity>
  );
}

function Divider() {
  return <View className="h-px bg-surface-elevated mx-4" />;
}
