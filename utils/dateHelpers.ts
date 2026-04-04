import {
  format,
  addDays,
  isSameDay,
  getDay,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
  differenceInMinutes,
  isAfter,
  isBefore,
  parseISO,
} from "date-fns";
import type { DayOfWeek } from "@/models/types";

const DAY_MAP: Record<number, DayOfWeek> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
};

export function getDayOfWeek(date: Date): DayOfWeek {
  return DAY_MAP[getDay(date)];
}

export function setTimeOnDate(date: Date, hour: number, minute: number): Date {
  return setMilliseconds(setSeconds(setMinutes(setHours(date, hour), minute), 0), 0);
}

export function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  const displayMinute = minute.toString().padStart(2, "0");
  return `${displayHour}:${displayMinute} ${period}`;
}

export function formatCountdown(targetDate: Date): string {
  const now = new Date();
  const diffMins = differenceInMinutes(targetDate, now);

  if (diffMins < 0) return "Past due";
  if (diffMins < 60) return `${diffMins}m`;

  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;

  if (hours < 24) return `${hours}h ${mins}m`;

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return `${days}d ${remainingHours}h`;
}

export function getNextOccurrence(
  hour: number,
  minute: number,
  days: DayOfWeek[],
  fromDate: Date = new Date()
): Date | null {
  if (days.length === 0) return null;

  for (let offset = 0; offset < 8; offset++) {
    const candidate = addDays(fromDate, offset);
    const dayKey = getDayOfWeek(candidate);

    if (!days.includes(dayKey)) continue;

    const alarmTime = setTimeOnDate(candidate, hour, minute);

    // Skip if today but time already passed
    if (offset === 0 && isAfter(fromDate, alarmTime)) continue;

    return alarmTime;
  }

  return null;
}

export function isDateInRange(
  date: Date,
  start: string | null,
  end: string | null
): boolean {
  if (!start || !end) return true;
  const d = setTimeOnDate(date, 0, 0);
  const s = parseISO(start);
  const e = parseISO(end);
  return (isAfter(d, s) || isSameDay(d, s)) && (isBefore(d, e) || isSameDay(d, e));
}

export function isDateInList(date: Date, dates: string[]): boolean {
  return dates.some((d) => isSameDay(date, parseISO(d)));
}

export function formatDateShort(date: Date): string {
  return format(date, "EEE, MMM d");
}

export { addDays, isSameDay, isAfter, isBefore, parseISO, format };
