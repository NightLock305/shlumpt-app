import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppSettings, CalendarLink, ScheduleType } from "@/models/types";
import { DEFAULT_SNOOZE_MINUTES, DEFAULT_SOUND_ID } from "@/utils/constants";

interface SettingsState extends AppSettings {
  scheduleCategories: ScheduleType[];
  setHasOnboarded: (value: boolean) => void;
  setDefaultSound: (soundId: string) => void;
  setDefaultSnooze: (minutes: number) => void;
  setTheme: (theme: AppSettings["theme"]) => void;
  setScheduleCategories: (categories: ScheduleType[]) => void;
  addCalendarLink: (link: CalendarLink) => void;
  removeCalendarLink: (calendarId: string) => void;
  updateCalendarLink: (calendarId: string, updates: Partial<CalendarLink>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Defaults
      hasOnboarded: false,
      defaultSoundId: DEFAULT_SOUND_ID,
      defaultSnoozeMinutes: DEFAULT_SNOOZE_MINUTES,
      calendarLinks: [],
      theme: "system",
      scheduleCategories: [],

      setHasOnboarded: (value) => set({ hasOnboarded: value }),
      setScheduleCategories: (categories) => set({ scheduleCategories: categories }),
      setDefaultSound: (soundId) => set({ defaultSoundId: soundId }),
      setDefaultSnooze: (minutes) => set({ defaultSnoozeMinutes: minutes }),
      setTheme: (theme) => set({ theme }),

      addCalendarLink: (link) =>
        set((state) => ({
          calendarLinks: [...state.calendarLinks, link],
        })),

      removeCalendarLink: (calendarId) =>
        set((state) => ({
          calendarLinks: state.calendarLinks.filter(
            (l) => l.calendarId !== calendarId
          ),
        })),

      updateCalendarLink: (calendarId, updates) =>
        set((state) => ({
          calendarLinks: state.calendarLinks.map((l) =>
            l.calendarId === calendarId ? { ...l, ...updates } : l
          ),
        })),
    }),
    {
      name: "shlumpt-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
