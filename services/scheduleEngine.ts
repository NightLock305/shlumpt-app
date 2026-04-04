import type { Alarm, Schedule, ScheduleException, AlarmDecision } from "@/models/types";
import { getDayOfWeek, isDateInRange, isDateInList } from "@/utils/dateHelpers";

/**
 * Pure function: determines whether an alarm should fire on a given date,
 * and what time it should fire at (accounting for late starts).
 */
export function shouldAlarmFire(
  alarm: Alarm,
  schedule: Schedule | null,
  exceptions: ScheduleException[],
  date: Date
): AlarmDecision {
  if (!alarm.enabled) {
    return { shouldFire: false, adjustedTime: null, reason: "Alarm is disabled" };
  }

  const dayOfWeek = getDayOfWeek(date);

  // If alarm is not linked to a schedule, use custom days
  if (!alarm.schedule_linked || !schedule) {
    const isActiveDay = alarm.custom_days.includes(dayOfWeek);
    return {
      shouldFire: isActiveDay,
      adjustedTime: isActiveDay ? { hour: alarm.hour, minute: alarm.minute } : null,
      reason: isActiveDay ? "Custom day match" : "Not a scheduled day",
    };
  }

  // ── Schedule-linked alarm logic ──

  // Check if date is within schedule's active range (school year)
  if (!isDateInRange(date, schedule.year_start, schedule.year_end)) {
    return {
      shouldFire: false,
      adjustedTime: null,
      reason: "Outside schedule date range",
    };
  }

  // Check if this day of week is an active day in the schedule
  if (!schedule.active_days.includes(dayOfWeek)) {
    return {
      shouldFire: false,
      adjustedTime: null,
      reason: "Not an active day in schedule",
    };
  }

  // Check exceptions for this date
  const dateStr = date.toISOString().split("T")[0];
  const exception = exceptions.find((e) => e.date === dateStr);

  if (exception) {
    switch (exception.exception_type) {
      case "no_school":
      case "day_off":
        if (alarm.smart_skip) {
          return {
            shouldFire: false,
            adjustedTime: null,
            reason: `Skipped: ${exception.exception_type.replace("_", " ")}`,
          };
        }
        // If smart_skip is off, alarm still fires at normal time
        return {
          shouldFire: true,
          adjustedTime: { hour: alarm.hour, minute: alarm.minute },
          reason: "Exception exists but smart_skip is off",
        };

      case "late_start":
        if (exception.adjusted_time && alarm.smart_skip) {
          const [h, m] = exception.adjusted_time.split(":").map(Number);
          return {
            shouldFire: true,
            adjustedTime: { hour: h, minute: m },
            reason: "Late start — adjusted time",
          };
        }
        return {
          shouldFire: true,
          adjustedTime: { hour: alarm.hour, minute: alarm.minute },
          reason: "Late start but no adjusted time set",
        };
    }
  }

  // Normal scheduled day
  return {
    shouldFire: true,
    adjustedTime: { hour: alarm.hour, minute: alarm.minute },
    reason: "Normal scheduled day",
  };
}

/**
 * Returns the exceptions from calendar events that match off keywords.
 */
export function calendarEventsToExceptions(
  events: { title: string; startDate: string }[],
  offKeywords: string[],
  scheduleId: string
): ScheduleException[] {
  return events
    .filter((event) =>
      offKeywords.some((keyword) =>
        event.title.toLowerCase().includes(keyword.toLowerCase())
      )
    )
    .map((event) => ({
      id: `cal-${event.startDate}`,
      schedule_id: scheduleId,
      date: event.startDate.split("T")[0],
      exception_type: "day_off" as const,
      adjusted_time: null,
    }));
}
