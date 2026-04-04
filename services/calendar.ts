import * as Calendar from "expo-calendar";
import { Platform } from "react-native";
import { addDays } from "date-fns";
import type { ScheduleException } from "@/models/types";
import { calendarEventsToExceptions } from "./scheduleEngine";
import { OFF_KEYWORDS, SCHEDULE_WINDOW_DAYS } from "@/utils/constants";

export async function requestCalendarPermission(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  return status === "granted";
}

export async function getCalendarPermissionStatus(): Promise<boolean> {
  const { status } = await Calendar.getCalendarPermissionsAsync();
  return status === "granted";
}

export async function getDeviceCalendars(): Promise<Calendar.Calendar[]> {
  const hasPermission = await getCalendarPermissionStatus();
  if (!hasPermission) return [];

  const calendars = await Calendar.getCalendarsAsync(
    Calendar.EntityTypes.EVENT
  );

  return calendars;
}

export async function getUpcomingEvents(
  calendarIds: string[],
  days: number = SCHEDULE_WINDOW_DAYS
): Promise<Calendar.Event[]> {
  if (calendarIds.length === 0) return [];

  const startDate = new Date();
  const endDate = addDays(startDate, days);

  const events = await Calendar.getEventsAsync(
    calendarIds,
    startDate,
    endDate
  );

  return events;
}

/**
 * Scan calendar events for off-day keywords and return schedule exceptions.
 */
export async function scanCalendarForExceptions(
  calendarIds: string[],
  scheduleId: string,
  keywords: string[] = OFF_KEYWORDS
): Promise<ScheduleException[]> {
  const events = await getUpcomingEvents(calendarIds);

  const simpleEvents = events.map((e) => ({
    title: e.title,
    startDate: String(e.startDate),
  }));

  return calendarEventsToExceptions(simpleEvents, keywords, scheduleId);
}
