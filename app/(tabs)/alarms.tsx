import { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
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

  useEffect(() => {
    fetchAlarms();
  }, []);

  async function handleAddAlarm() {
    if (!user) return;
    const newAlarm = await addAlarm(createDefaultAlarm(user.id));
    router.push(`/alarm/${newAlarm.id}`);
  }

  function handleDelete(alarm: Alarm) {
    Alert.alert("Delete Alarm", `Delete "${alarm.label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteAlarm(alarm.id),
      },
    ]);
  }

  function renderAlarm({ item }: { item: Alarm }) {
    const days = item.schedule_linked
      ? "Schedule linked"
      : item.custom_days
          .map((d) => DAYS_OF_WEEK.find((dw) => dw.key === d)?.short ?? d)
          .join(" ");

    return (
      <TouchableOpacity
        className="bg-surface-card rounded-2xl p-5 mb-3"
        onPress={() => router.push(`/alarm/${item.id}`)}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text
              className={`text-4xl font-light ${
                item.enabled ? "text-white" : "text-gray-600"
              }`}
            >
              {formatTime(item.hour, item.minute)}
            </Text>
            <View className="flex-row items-center mt-1.5">
              <Text
                className={`text-sm ${
                  item.enabled ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {item.label}
              </Text>
              {item.schedule_linked && (
                <View className="bg-primary-600/20 rounded px-1.5 py-0.5 ml-2">
                  <Text className="text-primary-400 text-xs">Linked</Text>
                </View>
              )}
            </View>
            <Text
              className={`text-xs mt-1 ${
                item.enabled ? "text-gray-500" : "text-gray-700"
              }`}
            >
              {days}
            </Text>
          </View>

          <Switch
            value={item.enabled}
            onValueChange={() => toggleAlarm(item.id)}
            trackColor={{ false: "#25253e", true: "#4f46e5" }}
            thumbColor={item.enabled ? "#ffffff" : "#6b7280"}
          />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View className="flex-1 bg-surface-dark">
      <FlatList
        data={alarms}
        keyExtractor={(item) => item.id}
        renderItem={renderAlarm}
        contentContainerClassName="px-5 pt-4 pb-24"
        ListEmptyComponent={
          <View className="items-center pt-20">
            <Ionicons name="alarm-outline" size={64} color="#374151" />
            <Text className="text-gray-500 text-lg mt-4">No alarms yet</Text>
            <Text className="text-gray-600 text-sm mt-1">
              Tap + to create your first alarm
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        className="absolute bottom-28 right-6 bg-primary-600 w-14 h-14 rounded-full items-center justify-center shadow-lg"
        onPress={handleAddAlarm}
        activeOpacity={0.8}
        style={{
          shadowColor: "#6366f1",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}
