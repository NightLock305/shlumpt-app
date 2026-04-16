export type DayOfWeek = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type ScheduleType = "school" | "work" | "college";

export type ExceptionType = "no_school" | "late_start" | "day_off";

// ── Permission Ranks ─────────────────────────
export type UserRank = "user" | "moderator" | "admin";

export const RANK_LABELS: Record<UserRank, string> = {
  user: "User",
  moderator: "Moderator",
  admin: "Admin",
};

export const RANK_DESCRIPTIONS: Record<UserRank, string> = {
  user: "Manage your own alarms & schedules",
  moderator: "Create & manage shared district schedules",
  admin: "Full control — manage users, permissions & app settings",
};

// Ordered from lowest to highest
export const RANK_LEVELS: UserRank[] = ["user", "moderator", "admin"];

export function hasMinRank(userRank: UserRank, requiredRank: UserRank): boolean {
  return RANK_LEVELS.indexOf(userRank) >= RANK_LEVELS.indexOf(requiredRank);
}

// ── Profile ──────────────────────────────────
export interface Profile {
  id: string;
  display_name: string | null;
  username: string | null;
  timezone: string;
  has_onboarded: boolean;
  rank: UserRank;
  created_at: string;
  updated_at: string;
}

// ── Alarm ──────────────────────────────────────
export interface Alarm {
  id: string;
  user_id: string;
  hour: number;
  minute: number;
  label: string;
  enabled: boolean;
  sound_id: string;
  snooze_minutes: number;
  vibrate: boolean;
  schedule_linked: boolean;
  linked_schedule_id: string | null;
  custom_days: DayOfWeek[];
  smart_skip: boolean;
  created_at: string;
  updated_at: string;
}

// ── Schedule ───────────────────────────────────
export interface Schedule {
  id: string;
  user_id: string;
  type: ScheduleType;
  name: string;
  active_days: DayOfWeek[];
  year_start: string | null;
  year_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduleException {
  id: string;
  schedule_id: string;
  date: string;
  exception_type: ExceptionType;
  adjusted_time: string | null; // HH:mm for late starts
}

// ── Calendar Event ────────────────────────────
export interface CalendarEvent {
  id: string;
  user_id: string;
  title: string;
  start_time: string; // ISO timestamp
  end_time: string; // ISO timestamp
  is_all_day: boolean;
  color_category: string; // maps to cal.* colors
  alarm_enabled: boolean;
  alarm_offset_minutes: number; // e.g. 15 = ring 15 min before
  is_favorited: boolean;
  created_at: string;
  updated_at: string;
}

// ── Calendar Link ─────────────────────────────
export interface CalendarLink {
  calendarId: string;
  calendarName: string;
  enabled: boolean;
  lastSynced: string | null;
  offKeywords: string[];
}

// ── Settings ───────────────────────────────────
export interface AppSettings {
  hasOnboarded: boolean;
  defaultSoundId: string;
  defaultSnoozeMinutes: number;
  calendarLinks: CalendarLink[];
  theme: "system" | "light" | "dark";
}

// ── Schedule Engine ────────────────────────────
export interface AlarmDecision {
  shouldFire: boolean;
  adjustedTime: { hour: number; minute: number } | null;
  reason: string;
}

// ── New alarm defaults ─────────────────────────
export function createDefaultAlarm(userId: string): Omit<Alarm, "id" | "created_at" | "updated_at"> {
  return {
    user_id: userId,
    hour: 7,
    minute: 0,
    label: "Alarm",
    enabled: true,
    sound_id: "default",
    snooze_minutes: 9,
    vibrate: true,
    schedule_linked: false,
    linked_schedule_id: null,
    custom_days: ["mon", "tue", "wed", "thu", "fri"],
    smart_skip: true,
  };
}
