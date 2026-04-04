import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useSession } from "@/hooks/useSession";
import { DAYS_OF_WEEK } from "@/utils/constants";
import type { Schedule, DayOfWeek, ScheduleType } from "@/models/types";

export default function ScheduleScreen() {
  const { user } = useSession();
  const schedules = useScheduleStore((s) => s.schedules);
  const exceptions = useScheduleStore((s) => s.exceptions);
  const fetchSchedules = useScheduleStore((s) => s.fetchSchedules);
  const fetchExceptions = useScheduleStore((s) => s.fetchExceptions);
  const addSchedule = useScheduleStore((s) => s.addSchedule);
  const updateSchedule = useScheduleStore((s) => s.updateSchedule);
  const deleteSchedule = useScheduleStore((s) => s.deleteSchedule);
  const addException = useScheduleStore((s) => s.addException);

  useEffect(() => {
    fetchSchedules();
  }, []);

  useEffect(() => {
    schedules.forEach((s) => fetchExceptions(s.id));
  }, [schedules.length]);

  function handleAddSchedule() {
    if (!user) return;

    Alert.alert("New Schedule", "What type of schedule?", [
      {
        text: "School",
        onPress: () => createSchedule("school"),
      },
      {
        text: "Work",
        onPress: () => createSchedule("work"),
      },
      {
        text: "College",
        onPress: () => createSchedule("college"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function createSchedule(type: ScheduleType) {
    if (!user) return;
    Alert.prompt?.(
      "Schedule Name",
      `Enter a name for your ${type} schedule`,
      async (name) => {
        if (name?.trim()) {
          await addSchedule({
            user_id: user.id,
            type,
            name: name.trim(),
            active_days: ["mon", "tue", "wed", "thu", "fri"],
            year_start: null,
            year_end: null,
          });
        }
      }
    ) ??
      // Fallback for Android (no Alert.prompt)
      (await addSchedule({
        user_id: user.id,
        type,
        name: `My ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        active_days: ["mon", "tue", "wed", "thu", "fri"],
        year_start: null,
        year_end: null,
      }));
  }

  function handleDeleteSchedule(schedule: Schedule) {
    Alert.alert(
      "Delete Schedule",
      `Delete "${schedule.name}"? Linked alarms will switch to custom days.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteSchedule(schedule.id),
        },
      ]
    );
  }

  function toggleDay(schedule: Schedule, day: DayOfWeek) {
    const newDays = schedule.active_days.includes(day)
      ? schedule.active_days.filter((d) => d !== day)
      : [...schedule.active_days, day];
    updateSchedule(schedule.id, { active_days: newDays });
  }

  return (
    <ScrollView
      className="flex-1 bg-surface-dark"
      contentContainerClassName="px-6 pt-4 pb-8"
    >
      {schedules.length === 0 ? (
        <View className="items-center pt-20">
          <Ionicons name="calendar-outline" size={64} color="#374151" />
          <Text className="text-gray-500 text-lg mt-4">No schedules</Text>
          <Text className="text-gray-600 text-sm mt-1 text-center px-8">
            Add a school or work schedule to enable smart alarm skipping
          </Text>
          <TouchableOpacity
            className="bg-primary-600 px-6 py-3 rounded-xl mt-6"
            onPress={handleAddSchedule}
          >
            <Text className="text-white font-medium">Add Schedule</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {schedules.map((schedule) => {
            const scheduleExceptions = exceptions.filter(
              (e) => e.schedule_id === schedule.id
            );

            return (
              <View
                key={schedule.id}
                className="bg-surface-card rounded-2xl p-5 mb-4"
              >
                {/* Header */}
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-row items-center flex-1">
                    <Ionicons
                      name={
                        schedule.type === "school"
                          ? "school-outline"
                          : schedule.type === "work"
                          ? "briefcase-outline"
                          : "library-outline"
                      }
                      size={22}
                      color="#818cf8"
                    />
                    <Text className="text-white font-semibold text-lg ml-2">
                      {schedule.name}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteSchedule(schedule)}
                    className="p-1"
                  >
                    <Ionicons name="trash-outline" size={18} color="#fb7185" />
                  </TouchableOpacity>
                </View>

                {/* Day Selector */}
                <Text className="text-gray-500 text-xs mb-2">Active Days</Text>
                <View className="flex-row justify-between mb-4">
                  {DAYS_OF_WEEK.map((day) => (
                    <TouchableOpacity
                      key={day.key}
                      className={`w-10 h-10 rounded-full items-center justify-center ${
                        schedule.active_days.includes(day.key)
                          ? "bg-primary-600"
                          : "bg-surface-elevated"
                      }`}
                      onPress={() => toggleDay(schedule, day.key)}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          schedule.active_days.includes(day.key)
                            ? "text-white"
                            : "text-gray-600"
                        }`}
                      >
                        {day.short}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Exceptions count */}
                <View className="flex-row items-center">
                  <Ionicons
                    name="calendar-clear-outline"
                    size={14}
                    color="#6b7280"
                  />
                  <Text className="text-gray-500 text-sm ml-1.5">
                    {scheduleExceptions.length} exception
                    {scheduleExceptions.length !== 1 ? "s" : ""} set
                  </Text>
                </View>
              </View>
            );
          })}

          {/* Add Schedule Button */}
          <TouchableOpacity
            className="bg-surface-card rounded-2xl p-4 items-center flex-row justify-center border-2 border-dashed border-gray-700"
            onPress={handleAddSchedule}
          >
            <Ionicons name="add-circle-outline" size={20} color="#6b7280" />
            <Text className="text-gray-500 font-medium ml-2">
              Add Schedule
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}
