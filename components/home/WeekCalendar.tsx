import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Calendar from "expo-calendar";
import { format, addDays, isToday } from "date-fns";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { shouldAlarmFire } from "@/services/scheduleEngine";
import { getCalendarPermissionStatus } from "@/services/calendar";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { formatTime } from "@/utils/dateHelpers";

interface DayAlarm {
  label: string;
  time: string; // formatted display time
}

interface DayEvent {
  title: string;
  time: string | null;
  isAllDay: boolean;
}

interface DayData {
  date: Date;
  dayLabel: string;
  alarms: DayAlarm[];
  events: DayEvent[];
  isToday: boolean;
}

export function WeekCalendar() {
  const alarms = useAlarmStore((s) => s.alarms);
  const schedules = useScheduleStore((s) => s.schedules);
  const exceptions = useScheduleStore((s) => s.exceptions);
  const calendarLinks = useSettingsStore((s) => s.calendarLinks);
  const [calendarEvents, setCalendarEvents] = useState<Calendar.Event[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    loadCalendarEvents();
  }, [calendarLinks]);

  async function loadCalendarEvents() {
    const hasPermission = await getCalendarPermissionStatus();
    if (!hasPermission) return;

    const enabledIds = calendarLinks
      .filter((l) => l.enabled)
      .map((l) => l.calendarId);

    try {
      let ids = enabledIds;
      if (ids.length === 0) {
        const allCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        ids = allCalendars.map((c) => c.id);
      }
      if (ids.length === 0) return;

      const start = new Date();
      const end = addDays(start, 7);
      const events = await Calendar.getEventsAsync(ids, start, end);
      setCalendarEvents(events);
    } catch {
      // Calendar access failed silently
    }
  }

  function buildDays(): DayData[] {
    const now = new Date();
    const days: DayData[] = [];

    for (let i = 0; i < 7; i++) {
      const date = addDays(now, i);
      const dayIsToday = isToday(date);
      const dateStr = format(date, "yyyy-MM-dd");

      // Collect alarms that fire on this day with their details
      const dayAlarms: DayAlarm[] = [];
      for (const alarm of alarms) {
        if (!alarm.enabled) continue;
        const schedule = alarm.linked_schedule_id
          ? schedules.find((s) => s.id === alarm.linked_schedule_id) ?? null
          : null;
        const scheduleExceptions = schedule
          ? exceptions.filter((e) => e.schedule_id === schedule.id)
          : [];
        const decision = shouldAlarmFire(alarm, schedule, scheduleExceptions, date);
        if (decision.shouldFire && decision.adjustedTime) {
          dayAlarms.push({
            label: alarm.label,
            time: formatTime(decision.adjustedTime.hour, decision.adjustedTime.minute),
          });
        }
      }

      // Get calendar events for this day
      const dayEvents: DayEvent[] = calendarEvents
        .filter((e) => {
          const eventDate = new Date(String(e.startDate));
          return format(eventDate, "yyyy-MM-dd") === dateStr;
        })
        .map((e) => ({
          title: e.title,
          time: e.allDay ? null : format(new Date(String(e.startDate)), "h:mm a"),
          isAllDay: e.allDay ?? false,
        }))
        .sort((a, b) => {
          if (a.isAllDay && !b.isAllDay) return 1;
          if (!a.isAllDay && b.isAllDay) return -1;
          return (a.time ?? "").localeCompare(b.time ?? "");
        });

      days.push({
        date,
        dayLabel: dayIsToday ? "Today" : format(date, "EEEE"),
        alarms: dayAlarms,
        events: dayEvents,
        isToday: dayIsToday,
      });
    }

    return days;
  }

  const days = buildDays();

  function isExpanded(idx: number, day: DayData): boolean {
    return day.isToday || expandedIndex === idx;
  }

  function toggleExpand(idx: number) {
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  }

  return (
    <View className="mt-6">
      <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-3 ml-1">
        This Week
      </Text>
      {days.map((day, idx) => {
        const expanded = isExpanded(idx, day);
        const hasContent = day.alarms.length > 0 || day.events.length > 0;

        return (
          <TouchableOpacity
            key={idx}
            className={`bg-creme rounded-2xl border border-linen mb-2 ${
              expanded ? "p-4" : "px-4 py-3"
            }`}
            activeOpacity={day.isToday ? 1 : 0.7}
            onPress={() => !day.isToday && toggleExpand(idx)}
            disabled={day.isToday}
          >
            {/* Header row */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <Text
                  className={`font-semibold ${
                    expanded ? "text-charcoal text-base" : "text-stone text-sm"
                  }`}
                >
                  {day.dayLabel}
                </Text>
                {!expanded && (
                  <Text className="text-pebble text-xs ml-2">
                    {format(day.date, "MMM d")}
                  </Text>
                )}
              </View>
              <View className="flex-row items-center">
                {day.alarms.length > 0 && (
                  <View className="flex-row items-center bg-baby-blue/15 px-2.5 py-1 rounded-lg mr-1.5">
                    <Ionicons name="alarm-outline" size={12} color="#92B4C7" />
                    <Text className="text-dusty-blue text-xs font-semibold ml-1">
                      {day.alarms.length}
                    </Text>
                  </View>
                )}
                {!day.isToday && (
                  <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={14}
                    color="#C9C5BE"
                  />
                )}
              </View>
            </View>

            {expanded && (
              <Text className="text-pebble text-xs mt-0.5">
                {format(day.date, "EEEE, MMMM d")}
              </Text>
            )}

            {/* Expanded content: alarms + events */}
            {expanded && (
              <View className="mt-3">
                {/* Alarms section */}
                {day.alarms.length > 0 && (
                  <View className="mb-2">
                    {day.alarms.map((alarm, aIdx) => (
                      <View key={`a-${aIdx}`} className="flex-row items-center mb-1.5">
                        <Ionicons name="alarm-outline" size={12} color="#92B4C7" />
                        <Text className="text-dusty-blue text-xs font-semibold ml-2 w-16">
                          {alarm.time}
                        </Text>
                        <Text className="text-charcoal text-sm flex-1" numberOfLines={1}>
                          {alarm.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Events section */}
                {day.events.length > 0 && (
                  <View>
                    {day.events.map((event, eIdx) => (
                      <View key={`e-${eIdx}`} className="flex-row items-center mb-1.5">
                        <View className="w-1.5 h-1.5 rounded-full bg-dusty-blue mr-2.5" />
                        {event.time && (
                          <Text className="text-stone text-xs w-16">{event.time}</Text>
                        )}
                        <Text
                          className={`text-charcoal text-sm flex-1 ${
                            event.isAllDay ? "italic" : ""
                          }`}
                          numberOfLines={1}
                        >
                          {event.title}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {!hasContent && (
                  <Text className="text-pebble text-xs italic">
                    No alarms or events
                  </Text>
                )}
              </View>
            )}

            {/* Collapsed: show summary if has content */}
            {!expanded && hasContent && (
              <Text className="text-pebble text-xs mt-1">
                {day.alarms.length > 0 && `${day.alarms.length} alarm${day.alarms.length !== 1 ? "s" : ""}`}
                {day.alarms.length > 0 && day.events.length > 0 && " · "}
                {day.events.length > 0 && `${day.events.length} event${day.events.length !== 1 ? "s" : ""}`}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
