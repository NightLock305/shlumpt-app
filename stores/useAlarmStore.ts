import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { Alarm, DayOfWeek } from "@/models/types";
import { supabase, withAuthRetry } from "@/lib/supabase";
import { rescheduleAllAlarms } from "@/services/alarmScheduler";

/**
 * Trigger a full notification reschedule using current state from both stores.
 * Called after any alarm mutation to keep OS notifications in sync.
 */
async function syncNotifications() {
  try {
    // Dynamic require to avoid circular dependency with useScheduleStore
    const { useScheduleStore } = require("@/stores/useScheduleStore");
    const alarms = useAlarmStore.getState().alarms;
    const schedules = useScheduleStore.getState().schedules;
    const exceptions = useScheduleStore.getState().exceptions;
    await rescheduleAllAlarms(alarms, schedules, exceptions);
  } catch (err) {
    console.error("Failed to sync notifications:", err);
  }
}

interface AlarmState {
  alarms: Alarm[];
  loading: boolean;

  fetchAlarms: () => Promise<void>;
  addAlarm: (alarm: Omit<Alarm, "id" | "created_at" | "updated_at">) => Promise<Alarm>;
  updateAlarm: (id: string, updates: Partial<Alarm>) => Promise<void>;
  deleteAlarm: (id: string) => Promise<void>;
  toggleAlarm: (id: string) => Promise<void>;
}

export const useAlarmStore = create<AlarmState>()(
  persist(
    (set, get) => ({
      alarms: [],
      loading: false,

      fetchAlarms: async () => {
        set({ loading: true });
        try {
          const { data, error } = await withAuthRetry(() =>
            supabase
              .from("alarms")
              .select("*")
              .order("hour", { ascending: true })
              .order("minute", { ascending: true })
          );

          if (error) throw error;
          if (data) set({ alarms: data as Alarm[] });
        } catch (err) {
          console.error("Failed to fetch alarms:", err);
          // Keep local data from AsyncStorage as fallback
        } finally {
          set({ loading: false });
        }
      },

      addAlarm: async (alarmData) => {
        const now = new Date().toISOString();
        const newAlarm: Alarm = {
          ...alarmData,
          id: Crypto.randomUUID(),
          created_at: now,
          updated_at: now,
        };

        // Optimistic update — UI shows the alarm immediately
        set((state) => ({ alarms: [...state.alarms, newAlarm] }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("alarms").insert(newAlarm)
          );
          if (error) throw error;
          syncNotifications();
        } catch (err) {
          set((state) => ({
            alarms: state.alarms.filter((a) => a.id !== newAlarm.id),
          }));
          console.error("Failed to add alarm:", err);
        }

        return newAlarm;
      },

      updateAlarm: async (id, updates) => {
        const prev = get().alarms;
        const updated = { ...updates, updated_at: new Date().toISOString() };

        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, ...updated } : a
          ),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("alarms").update(updated).eq("id", id)
          );
          if (error) throw error;
          syncNotifications();
        } catch (err) {
          set({ alarms: prev });
          console.error("Failed to update alarm:", err);
        }
      },

      deleteAlarm: async (id) => {
        const prev = get().alarms;

        set((state) => ({
          alarms: state.alarms.filter((a) => a.id !== id),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("alarms").delete().eq("id", id)
          );
          if (error) throw error;
          syncNotifications();
        } catch (err) {
          set({ alarms: prev });
          console.error("Failed to delete alarm:", err);
        }
      },

      toggleAlarm: async (id) => {
        const alarm = get().alarms.find((a) => a.id === id);
        if (!alarm) return;
        await get().updateAlarm(id, { enabled: !alarm.enabled });
      },
    }),
    {
      name: "shlumpt-alarms",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
