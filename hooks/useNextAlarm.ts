import { useMemo } from "react";
import { useAlarmStore } from "@/stores/useAlarmStore";
import { useScheduleStore } from "@/stores/useScheduleStore";
import { shouldAlarmFire } from "@/services/scheduleEngine";
import { getNextOccurrence, setTimeOnDate, addDays } from "@/utils/dateHelpers";
import { SCHEDULE_WINDOW_DAYS } from "@/utils/constants";

interface NextAlarmInfo {
  alarm: ReturnType<typeof useAlarmStore.getState>["alarms"][0] | null;
  fireTime: Date | null;
  reason: string;
}

export function useNextAlarm(): NextAlarmInfo {
  const alarms = useAlarmStore((s) => s.alarms);
  const schedules = useScheduleStore((s) => s.schedules);
  const exceptions = useScheduleStore((s) => s.exceptions);

  return useMemo(() => {
    const now = new Date();
    let earliest: NextAlarmInfo = { alarm: null, fireTime: null, reason: "" };

    for (const alarm of alarms) {
      if (!alarm.enabled) continue;

      const schedule = alarm.linked_schedule_id
        ? schedules.find((s) => s.id === alarm.linked_schedule_id) ?? null
        : null;

      const scheduleExceptions = schedule
        ? exceptions.filter((e) => e.schedule_id === schedule.id)
        : [];

      // Check next SCHEDULE_WINDOW_DAYS days
      for (let offset = 0; offset < SCHEDULE_WINDOW_DAYS; offset++) {
        const date = addDays(now, offset);
        const decision = shouldAlarmFire(alarm, schedule, scheduleExceptions, date);

        if (!decision.shouldFire || !decision.adjustedTime) continue;

        const fireTime = setTimeOnDate(
          date,
          decision.adjustedTime.hour,
          decision.adjustedTime.minute
        );

        if (fireTime <= now) continue;

        if (!earliest.fireTime || fireTime < earliest.fireTime) {
          earliest = { alarm, fireTime, reason: decision.reason };
        }
        break; // Found next occurrence for this alarm
      }
    }

    return earliest;
  }, [alarms, schedules, exceptions]);
}
