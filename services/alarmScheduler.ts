import { addDays } from "date-fns";
import type { Alarm, Schedule, ScheduleException } from "@/models/types";
import { shouldAlarmFire } from "./scheduleEngine";
import {
  scheduleAlarmNotification,
  cancelAllAlarmNotifications,
  getScheduledNotifications,
} from "./notifications";
import { SCHEDULE_WINDOW_DAYS, MAX_SCHEDULED_NOTIFICATIONS } from "@/utils/constants";

interface ScheduledAlarmRecord {
  alarmId: string;
  notificationId: string;
  date: string;
}

// In-memory tracking of what we've scheduled
let scheduledRecords: ScheduledAlarmRecord[] = [];

/**
 * Reschedules all alarm notifications for the next SCHEDULE_WINDOW_DAYS.
 * Cancels all existing notifications first, then schedules fresh.
 */
export async function rescheduleAllAlarms(
  alarms: Alarm[],
  schedules: Schedule[],
  exceptions: ScheduleException[]
): Promise<void> {
  // Cancel everything and start fresh
  await cancelAllAlarmNotifications();
  scheduledRecords = [];

  const enabledAlarms = alarms.filter((a) => a.enabled);
  const today = new Date();
  let scheduledCount = 0;

  for (let dayOffset = 0; dayOffset < SCHEDULE_WINDOW_DAYS; dayOffset++) {
    if (scheduledCount >= MAX_SCHEDULED_NOTIFICATIONS) break;

    const date = addDays(today, dayOffset);

    for (const alarm of enabledAlarms) {
      if (scheduledCount >= MAX_SCHEDULED_NOTIFICATIONS) break;

      const schedule = alarm.linked_schedule_id
        ? schedules.find((s) => s.id === alarm.linked_schedule_id) ?? null
        : null;

      const scheduleExceptions = schedule
        ? exceptions.filter((e) => e.schedule_id === schedule.id)
        : [];

      const decision = shouldAlarmFire(alarm, schedule, scheduleExceptions, date);

      if (!decision.shouldFire || !decision.adjustedTime) continue;

      // Skip if alarm time already passed today
      const alarmDate = new Date(date);
      alarmDate.setHours(decision.adjustedTime.hour, decision.adjustedTime.minute, 0, 0);
      if (alarmDate <= today) continue;

      try {
        const notificationId = await scheduleAlarmNotification(
          alarm.id,
          decision.adjustedTime.hour,
          decision.adjustedTime.minute,
          alarm.label,
          date,
          alarm.sound_id
        );

        scheduledRecords.push({
          alarmId: alarm.id,
          notificationId,
          date: date.toISOString().split("T")[0],
        });

        scheduledCount++;
      } catch (err) {
        console.error(`Failed to schedule alarm ${alarm.id}:`, err);
      }
    }
  }

  console.log(`Scheduled ${scheduledCount} alarm notifications`);
}

/**
 * Cancel notifications for a specific alarm and reschedule.
 */
export async function rescheduleAlarm(
  alarm: Alarm,
  schedule: Schedule | null,
  exceptions: ScheduleException[]
): Promise<void> {
  // For simplicity, just reschedule everything
  // In production, you'd selectively cancel and re-add
  const { useAlarmStore } = require("@/stores/useAlarmStore");
  const { useScheduleStore } = require("@/stores/useScheduleStore");

  const allAlarms = useAlarmStore.getState().alarms;
  const allSchedules = useScheduleStore.getState().schedules;
  const allExceptions = useScheduleStore.getState().exceptions;

  await rescheduleAllAlarms(allAlarms, allSchedules, allExceptions);
}

export function getScheduledRecords(): ScheduledAlarmRecord[] {
  return [...scheduledRecords];
}
