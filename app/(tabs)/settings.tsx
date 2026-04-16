import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AudioModule, createAudioPlayer } from "expo-audio";
import { Asset } from "expo-asset";
import { supabase } from "@/lib/supabase";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { usePermissions } from "@/hooks/usePermissions";
import { useSession } from "@/hooks/useSession";
import { useProfile } from "@/hooks/useProfile";
import { ALARM_SOUNDS } from "@/utils/constants";
import { RANK_LABELS } from "@/models/types";
import { SoundPickerModal } from "@/components/shared/SoundPickerModal";

export default function SettingsScreen() {
  const { user } = useSession();
  const { defaultSoundId, defaultSnoozeMinutes, theme, scheduleCategories, setDefaultSound, setDefaultSnooze, setTheme, setScheduleCategories } = useSettingsStore();
  const { notifications, calendar, requestCalendar } = usePermissions();
  const { profile, rank } = useProfile();
  const currentSound = ALARM_SOUNDS.find((s) => s.id === defaultSoundId);
  const [soundPickerVisible, setSoundPickerVisible] = useState(false);

  function handleSnoozePicker() {
    Alert.alert("Snooze Duration", "Choose duration", [
      ...[5, 9, 10, 15, 20, 30].map((m) => ({ text: `${m} min${m === defaultSnoozeMinutes ? " ✓" : ""}`, onPress: () => setDefaultSnooze(m) })),
      { text: "Cancel", onPress: () => {} },
    ]);
  }

  return (
    <ScrollView className="flex-1 bg-alabaster" contentContainerClassName="px-6 pt-4 pb-8">
      {/* ── DEBUG: Audio Diagnostic Button ── */}
      <TouchableOpacity
        className="bg-dusty-rose rounded-2xl py-4 items-center mb-4"
        onPress={async () => {
          try {
            // Step 1: Set audio mode
            await AudioModule.setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" });

            // Step 2: Resolve asset
            const asset = Asset.fromModule(require("@/assets/sounds/alarm-default.mp3"));
            const beforeDownload = `uri: ${asset.uri}\nlocalUri: ${asset.localUri}\ntype: ${asset.type}`;

            // Step 3: Download
            await asset.downloadAsync();
            const afterDownload = `uri: ${asset.uri}\nlocalUri: ${asset.localUri}`;

            // Step 4: Create player with explicit URI
            const source = { uri: asset.localUri || asset.uri };
            const player = createAudioPlayer(source);

            // Step 5: Play
            player.volume = 1.0;
            player.loop = true;
            player.play();

            // Step 6: Report
            setTimeout(() => {
              Alert.alert("Audio Debug", [
                `BEFORE download:\n${beforeDownload}`,
                `AFTER download:\n${afterDownload}`,
                `Source passed: ${JSON.stringify(source)}`,
                `Player loaded: ${player.isLoaded}`,
                `Player playing: ${player.playing}`,
                `Player duration: ${player.duration}`,
                `Player time: ${player.currentTime}`,
              ].join("\n\n"));
            }, 1000);
          } catch (err: any) {
            Alert.alert("Error", err.message + "\n\n" + err.stack);
          }
        }}
      >
        <Text className="text-charcoal font-bold text-sm">DEBUG AUDIO</Text>
      </TouchableOpacity>

      {/* ── Profile Card ── */}
      <View className="bg-creme rounded-2xl p-5 border border-linen mb-6">
        <View className="flex-row items-center">
          <View className="bg-baby-blue/20 w-14 h-14 rounded-2xl items-center justify-center mr-4">
            <Text className="text-dusty-blue text-xl font-bold">
              {(profile?.display_name?.[0] || profile?.username?.[0] || "?").toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-charcoal font-bold text-base">
              {profile?.display_name ?? profile?.username ?? "User"}
            </Text>
            {profile?.username && (
              <Text className="text-stone text-xs">@{profile.username}</Text>
            )}
            <Text className="text-pebble text-xs mt-0.5">{user?.email}</Text>
          </View>
          <View className="bg-baby-blue/20 px-3 py-1.5 rounded-xl">
            <Text className="text-dusty-blue text-[10px] font-bold uppercase tracking-wider">
              {RANK_LABELS[rank]}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Alarm Defaults ── */}
      <SectionLabel text="Alarm Defaults" />
      <View className="bg-creme rounded-2xl overflow-hidden mb-6 border border-linen">
        <Row icon="musical-notes-outline" label="Default Sound" value={currentSound?.name ?? "Default"} onPress={() => setSoundPickerVisible(true)} />
        <Sep />
        <Row icon="timer-outline" label="Snooze" value={`${defaultSnoozeMinutes} min`} onPress={handleSnoozePicker} />
      </View>

      {/* ── Permissions ── */}
      <SectionLabel text="Permissions" />
      <View className="bg-creme rounded-2xl overflow-hidden mb-6 border border-linen">
        <View className="flex-row items-center px-4 py-3.5">
          <Ionicons name="notifications-outline" size={18} color="#92B4C7" />
          <Text className="text-charcoal flex-1 ml-3 text-sm">Notifications</Text>
          <StatusBadge granted={notifications} />
        </View>
        <Sep />
        <TouchableOpacity className="flex-row items-center px-4 py-3.5" onPress={!calendar ? requestCalendar : undefined} activeOpacity={calendar ? 1 : 0.7}>
          <Ionicons name="calendar-outline" size={18} color="#92B4C7" />
          <Text className="text-charcoal flex-1 ml-3 text-sm">Calendar</Text>
          <StatusBadge granted={calendar} optional />
        </TouchableOpacity>
      </View>

      {/* ── Schedule Category ── */}
      <SectionLabel text="Schedule" />
      <View className="bg-creme rounded-2xl overflow-hidden mb-6 border border-linen">
        <Row
          icon="school-outline"
          label="Category"
          value={
            scheduleCategories.length === 0
              ? "None"
              : scheduleCategories.length === 3
              ? "All"
              : scheduleCategories.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(", ")
          }
          onPress={() =>
            Alert.alert("Schedule Category", "What's your schedule?", [
              { text: "K-12 School", onPress: () => setScheduleCategories(["school"]) },
              { text: "Work", onPress: () => setScheduleCategories(["work"]) },
              { text: "College", onPress: () => setScheduleCategories(["college"]) },
              { text: "Both / All", onPress: () => setScheduleCategories(["school", "work", "college"]) },
              { text: "None", onPress: () => setScheduleCategories([]) },
              { text: "Cancel", style: "cancel" },
            ])
          }
        />
      </View>

      {/* ── Appearance ── */}
      <SectionLabel text="Appearance" />
      <View className="bg-creme rounded-2xl overflow-hidden mb-6 border border-linen">
        <Row icon="color-palette-outline" label="Theme" value={theme.charAt(0).toUpperCase() + theme.slice(1)} onPress={() =>
          Alert.alert("Theme", "Choose appearance", [
            { text: "System", onPress: () => setTheme("system") },
            { text: "Light", onPress: () => setTheme("light") },
            { text: "Dark", onPress: () => setTheme("dark") },
            { text: "Cancel", style: "cancel" },
          ])
        } />
      </View>

      {/* ── Account ── */}
      <SectionLabel text="Account" />
      <View className="bg-creme rounded-2xl overflow-hidden mb-6 border border-linen">
        <TouchableOpacity
          className="px-4 py-3.5 flex-row items-center"
          onPress={() => Alert.alert("Sign Out", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            { text: "Sign Out", style: "destructive", onPress: () => supabase.auth.signOut() },
          ])}
        >
          <Ionicons name="log-out-outline" size={18} color="#D4A9A0" />
          <Text className="text-dusty-rose ml-3 text-sm font-semibold">Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View className="items-center mt-2">
        <Text className="text-pebble text-xs">Shlumpt v1.0.0</Text>
        <Text className="text-pebble text-[10px] mt-0.5">Butler Enterprises</Text>
      </View>

      <SoundPickerModal
        visible={soundPickerVisible}
        currentSoundId={defaultSoundId}
        onSelect={setDefaultSound}
        onClose={() => setSoundPickerVisible(false)}
      />
    </ScrollView>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2 ml-1">
      {text}
    </Text>
  );
}

function Row({ icon, label, value, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; onPress: () => void }) {
  return (
    <TouchableOpacity className="flex-row items-center px-4 py-3.5" onPress={onPress} activeOpacity={0.7}>
      <Ionicons name={icon} size={18} color="#92B4C7" />
      <Text className="text-charcoal flex-1 ml-3 text-sm">{label}</Text>
      <Text className="text-stone text-sm mr-1.5">{value}</Text>
      <Ionicons name="chevron-forward" size={14} color="#C9C5BE" />
    </TouchableOpacity>
  );
}

function Sep() {
  return <View className="h-px bg-linen mx-4" />;
}

function StatusBadge({ granted, optional }: { granted: boolean; optional?: boolean }) {
  return (
    <View className={`px-2.5 py-1 rounded-lg ${granted ? "bg-sage/20" : optional ? "bg-wheat/20" : "bg-blush/20"}`}>
      <Text className={`text-[10px] font-bold ${granted ? "text-charcoal" : "text-charcoal"}`}>
        {granted ? "ON" : optional ? "OFF" : "OFF"}
      </Text>
    </View>
  );
}
