import { useEffect, useState, useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Calendar, DateData } from "react-native-calendars";
import { format, parseISO, isSameDay } from "date-fns";
import * as DeviceCalendar from "expo-calendar";
import { useCalendarStore } from "@/stores/useCalendarStore";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { useSession } from "@/hooks/useSession";
import { shouldAlarmFire } from "@/services/scheduleEngine";
import { getCalendarPermissionStatus } from "@/services/calendar";
import { useSettingsStore } from "@/stores/useSettingsStore";
import type { CalendarEvent } from "@/models/types";

const COLOR_MAP: Record<string, string> = {
  lecture: "#B8D4E3",
  lab: "#BACDB0",
  exam: "#D4A9A0",
  study: "#C5BFCF",
  office: "#C7BDA8",
  personal: "#A8B8BF",
};

export default function CalendarScreen() {
  const router = useRouter();
  const { user } = useSession();
  const events = useCalendarStore((s) => s.events);
  const fetchEvents = useCalendarStore((s) => s.fetchEvents);
  const deleteEvent = useCalendarStore((s) => s.deleteEvent);
  const alarms = useAlarmStore((s) => s.alarms);
  const schedules = useScheduleStore((s) => s.schedules);
  const exceptions = useScheduleStore((s) => s.exceptions);
  const calendarLinks = useSettingsStore((s) => s.calendarLinks);

  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [deviceEvents, setDeviceEvents] = useState<DeviceCalendar.Event[]>([]);

  useEffect(() => {
    fetchEvents();
    loadDeviceEvents();
  }, []);

  async function loadDeviceEvents() {
    const hasPermission = await getCalendarPermissionStatus();
    if (!hasPermission) return;

    try {
      const calendars = await DeviceCalendar.getCalendarsAsync(DeviceCalendar.EntityTypes.EVENT);
      const enabledIds = calendarLinks.filter((l) => l.enabled).map((l) => l.calendarId);
      const ids = enabledIds.length > 0 ? enabledIds : calendars.map((c) => c.id);
      if (ids.length === 0) return;

      const start = new Date();
      start.setDate(start.getDate() - 7); // show past week too
      const end = new Date();
      end.setDate(end.getDate() + 60); // 2 months ahead

      const deviceEvts = await DeviceCalendar.getEventsAsync(ids, start, end);
      setDeviceEvents(deviceEvts);
    } catch {}
  }

  // Build marked dates for the calendar (dots for events/alarms)
  const markedDates = useMemo(() => {
    const marks: Record<string, { dots: { color: string }[]; selected?: boolean; selectedColor?: string }> = {};

    // Mark in-app events
    for (const event of events) {
      const dateStr = format(parseISO(event.start_time), "yyyy-MM-dd");
      if (!marks[dateStr]) marks[dateStr] = { dots: [] };
      const color = COLOR_MAP[event.color_category] || "#A8B8BF";
      if (marks[dateStr].dots.length < 3) {
        marks[dateStr].dots.push({ color });
      }
    }

    // Mark device calendar events
    for (const event of deviceEvents) {
      const dateStr = format(new Date(String(event.startDate)), "yyyy-MM-dd");
      if (!marks[dateStr]) marks[dateStr] = { dots: [] };
      if (marks[dateStr].dots.length < 3) {
        marks[dateStr].dots.push({ color: "#92B4C7" });
      }
    }

    // Mark selected date
    if (marks[selectedDate]) {
      marks[selectedDate] = { ...marks[selectedDate], selected: true, selectedColor: "#92B4C7" };
    } else {
      marks[selectedDate] = { dots: [], selected: true, selectedColor: "#92B4C7" };
    }

    return marks;
  }, [events, deviceEvents, selectedDate]);

  // Get events for the selected date
  const selectedDateEvents = useMemo(() => {
    const dateObj = parseISO(selectedDate);
    const items: { id: string; title: string; time: string | null; isAllDay: boolean; color: string; isDevice: boolean; source: string }[] = [];

    // In-app events
    for (const event of events) {
      const eventDate = parseISO(event.start_time);
      if (isSameDay(eventDate, dateObj)) {
        items.push({
          id: event.id,
          title: event.title,
          time: event.is_all_day ? null : format(eventDate, "h:mm a"),
          isAllDay: event.is_all_day,
          color: COLOR_MAP[event.color_category] || "#A8B8BF",
          isDevice: false,
          source: "Shlumpt",
        });
      }
    }

    // Device calendar events
    for (const event of deviceEvents) {
      const eventDate = new Date(String(event.startDate));
      if (isSameDay(eventDate, dateObj)) {
        items.push({
          id: `device-${event.id}`,
          title: event.title,
          time: event.allDay ? null : format(eventDate, "h:mm a"),
          isAllDay: event.allDay ?? false,
          color: "#92B4C7",
          isDevice: true,
          source: "Calendar",
        });
      }
    }

    // Sort: timed events first (by time), then all-day
    items.sort((a, b) => {
      if (a.isAllDay && !b.isAllDay) return 1;
      if (!a.isAllDay && b.isAllDay) return -1;
      return (a.time ?? "").localeCompare(b.time ?? "");
    });

    return items;
  }, [events, deviceEvents, selectedDate]);

  // Count alarms for selected date
  const alarmCount = useMemo(() => {
    const dateObj = parseISO(selectedDate);
    let count = 0;
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      const schedule = alarm.linked_schedule_id
        ? schedules.find((s) => s.id === alarm.linked_schedule_id) ?? null
        : null;
      const scheduleExceptions = schedule
        ? exceptions.filter((e) => e.schedule_id === schedule.id)
        : [];
      const decision = shouldAlarmFire(alarm, schedule, scheduleExceptions, dateObj);
      if (decision.shouldFire) count++;
    }
    return count;
  }, [alarms, schedules, exceptions, selectedDate]);

  function handleAddEvent() {
    router.push({ pathname: "/event/[id]" as any, params: { id: "new" } });
  }

  function handleDeleteEvent(event: { id: string; title: string; isDevice: boolean }) {
    if (event.isDevice) return; // Can't delete device calendar events
    Alert.alert("Delete Event", `Delete "${event.title}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteEvent(event.id) },
    ]);
  }

  return (
    <View className="flex-1 bg-alabaster">
      <ScrollView contentContainerClassName="pb-24">
        {/* Month Calendar */}
        <Calendar
          onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
          markedDates={markedDates}
          markingType="multi-dot"
          theme={{
            backgroundColor: "transparent",
            calendarBackground: "transparent",
            textSectionTitleColor: "#8A8680",
            selectedDayBackgroundColor: "#92B4C7",
            selectedDayTextColor: "#3E3E38",
            todayTextColor: "#92B4C7",
            dayTextColor: "#3E3E38",
            textDisabledColor: "#C9C5BE",
            dotColor: "#92B4C7",
            selectedDotColor: "#3E3E38",
            arrowColor: "#92B4C7",
            monthTextColor: "#3E3E38",
            textDayFontWeight: "500",
            textMonthFontWeight: "700",
            textDayHeaderFontWeight: "600",
            textDayFontSize: 15,
            textMonthFontSize: 17,
            textDayHeaderFontSize: 12,
          }}
        />

        {/* Day Detail Section */}
        <View className="px-6 mt-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-charcoal text-base font-bold">
              {format(parseISO(selectedDate), "EEEE, MMMM d")}
            </Text>
            {alarmCount > 0 && (
              <View className="flex-row items-center bg-baby-blue/15 px-2.5 py-1 rounded-lg">
                <Ionicons name="alarm-outline" size={12} color="#92B4C7" />
                <Text className="text-dusty-blue text-xs font-semibold ml-1">
                  {alarmCount} alarm{alarmCount !== 1 ? "s" : ""}
                </Text>
              </View>
            )}
          </View>

          {selectedDateEvents.length === 0 ? (
            <View className="bg-creme rounded-2xl p-6 items-center border border-linen">
              <Ionicons name="calendar-outline" size={28} color="#C9C5BE" />
              <Text className="text-stone text-sm mt-2">No events this day</Text>
            </View>
          ) : (
            selectedDateEvents.map((event) => (
              <TouchableOpacity
                key={event.id}
                className="bg-creme rounded-2xl px-4 py-3.5 mb-2 flex-row items-center border border-linen"
                onPress={() => {
                  if (!event.isDevice) {
                    router.push({ pathname: "/event/[id]" as any, params: { id: event.id } });
                  }
                }}
                onLongPress={() => handleDeleteEvent(event)}
                activeOpacity={event.isDevice ? 1 : 0.7}
              >
                <View
                  className="w-1 h-8 rounded-full mr-3"
                  style={{ backgroundColor: event.color }}
                />
                <View className="flex-1">
                  <Text className="text-charcoal text-sm font-semibold" numberOfLines={1}>
                    {event.title}
                  </Text>
                  <Text className="text-stone text-xs mt-0.5">
                    {event.time ?? "All day"} · {event.source}
                  </Text>
                </View>
                {!event.isDevice && (
                  <Ionicons name="chevron-forward" size={14} color="#C9C5BE" />
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        className="absolute bottom-28 right-6 bg-baby-blue w-14 h-14 rounded-2xl items-center justify-center"
        onPress={handleAddEvent}
        activeOpacity={0.8}
        style={{
          shadowColor: "#92B4C7",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="#3E3E38" />
      </TouchableOpacity>
    </View>
  );
}
