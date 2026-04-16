import { useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, Switch, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useSession } from "@/hooks/useSession";
import { createDefaultAlarm } from "@/models/types";
import { formatTime } from "@/utils/dateHelpers";
import { DAYS_OF_WEEK } from "@/utils/constants";
import type { Alarm } from "@/models/types";

export default function AlarmsScreen() {
  const router = useRouter();
  const { user } = useSession();
  const alarms = useAlarmStore((s) => s.alarms);
  const fetchAlarms = useAlarmStore((s) => s.fetchAlarms);
  const addAlarm = useAlarmStore((s) => s.addAlarm);
  const toggleAlarm = useAlarmStore((s) => s.toggleAlarm);
  const deleteAlarm = useAlarmStore((s) => s.deleteAlarm);

  useEffect(() => { fetchAlarms(); }, []);

  async function handleAddAlarm() {
    if (!user) return;
    const newAlarm = await addAlarm(createDefaultAlarm(user.id));
    router.push(`/alarm/${newAlarm.id}`);
  }

  function handleDelete(alarm: Alarm) {
    Alert.alert("Delete Alarm", `Delete "${alarm.label}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteAlarm(alarm.id) },
    ]);
  }

  function renderAlarm({ item }: { item: Alarm }) {
    const days = item.schedule_linked
      ? "Schedule linked"
      : item.custom_days
          .map((d) => DAYS_OF_WEEK.find((dw) => dw.key === d)?.short ?? d)
          .join("  ");

    return (
      <TouchableOpacity
        className={`bg-creme rounded-2xl p-5 mb-3 border ${item.enabled ? "border-linen" : "border-linen/60"}`}
        onPress={() => router.push(`/alarm/${item.id}`)}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
        style={item.enabled ? {
          shadowColor: "#8A8680",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        } : undefined}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className={`text-4xl font-extralight tracking-tight ${
              item.enabled ? "text-charcoal" : "text-pebble"
            }`}>
              {formatTime(item.hour, item.minute)}
            </Text>
            <View className="flex-row items-center mt-2">
              <Text className={`text-sm font-medium ${item.enabled ? "text-stone" : "text-pebble"}`}>
                {item.label}
              </Text>
              {item.schedule_linked && (
                <View className="bg-baby-blue/20 rounded-lg px-2 py-0.5 ml-2">
                  <Text className="text-dusty-blue text-[10px] font-bold">LINKED</Text>
                </View>
              )}
            </View>
            <Text className={`text-xs mt-1 tracking-wide ${item.enabled ? "text-pebble" : "text-pebble/60"}`}>
              {days}
            </Text>
          </View>

          <Switch
            value={item.enabled}
            onValueChange={() => toggleAlarm(item.id)}
            trackColor={{ false: "#E5E1DA", true: "#B8D4E3" }}
            thumbColor="#F2F0EB"
            style={{ transform: [{ scale: 0.9 }] }}
          />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View className="flex-1 bg-alabaster">
      <FlatList
        data={alarms}
        keyExtractor={(item) => item.id}
        renderItem={renderAlarm}
        contentContainerClassName="px-5 pt-4 pb-28"
        ListEmptyComponent={
          <View className="items-center pt-24">
            <View className="bg-linen w-20 h-20 rounded-2xl items-center justify-center mb-5">
              <Ionicons name="alarm-outline" size={40} color="#C9C5BE" />
            </View>
            <Text className="text-charcoal text-lg font-semibold">No alarms yet</Text>
            <Text className="text-stone text-sm mt-1">
              Tap the + button to create your first alarm
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        className="absolute bottom-28 right-6 bg-baby-blue w-14 h-14 rounded-2xl items-center justify-center"
        onPress={handleAddAlarm}
        activeOpacity={0.8}
        style={{
          shadowColor: "#92B4C7",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="#3E3E38" />
      </TouchableOpacity>
    </View>
  );
}
