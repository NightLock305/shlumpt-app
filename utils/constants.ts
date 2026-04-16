import type { DayOfWeek } from "@/models/types";

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string }[] = [
  { key: "mon", label: "Monday", short: "M" },
  { key: "tue", label: "Tuesday", short: "T" },
  { key: "wed", label: "Wednesday", short: "W" },
  { key: "thu", label: "Thursday", short: "T" },
  { key: "fri", label: "Friday", short: "F" },
  { key: "sat", label: "Saturday", short: "S" },
  { key: "sun", label: "Sunday", short: "S" },
];

export const WEEKDAYS: DayOfWeek[] = ["mon", "tue", "wed", "thu", "fri"];
export const WEEKEND: DayOfWeek[] = ["sat", "sun"];

export const DEFAULT_SNOOZE_MINUTES = 9;
export const DEFAULT_SOUND_ID = "default";

export const ALARM_SOUNDS = [
  { id: "default", name: "Morning Rise", file: "morning-rise.mp3" },
  { id: "gentle", name: "Gentle Chime", file: "gentle-chime.mp3" },
  { id: "classic", name: "Classic Bell", file: "classic-bell.mp3" },
  { id: "digital", name: "Digital Beep", file: "digital-beep.mp3" },
  { id: "nature", name: "Bird Song", file: "bird-song.mp3" },
  { id: "none", name: "No Sound", file: null },
];

export const OFF_KEYWORDS = [
  "no school",
  "holiday",
  "day off",
  "pto",
  "vacation",
  "break",
  "closed",
  "cancelled",
  "canceled",
];

export const NOTIFICATION_CHANNEL_ID = "shlumpt-alarms";
export const NOTIFICATION_CHANNEL_NAME = "Alarms";

export const MAX_SCHEDULED_NOTIFICATIONS = 60; // iOS limit is 64, keep buffer
export const SCHEDULE_WINDOW_DAYS = 14;
