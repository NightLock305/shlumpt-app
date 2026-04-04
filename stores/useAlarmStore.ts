import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuid } from "uuid";
import type { Alarm, DayOfWeek } from "@/models/types";
import { supabase } from "@/lib/supabase";

interface AlarmState {
  alarms: Alarm[];
  loading: boolean;

  // Actions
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
          const { data, error } = await supabase
            .from("alarms")
            .select("*")
            .order("hour", { ascending: true })
            .order("minute", { ascending: true });

          if (error) throw error;
          if (data) set({ alarms: data as Alarm[] });
        } catch (err) {
          console.error("Failed to fetch alarms:", err);
        } finally {
          set({ loading: false });
        }
      },

      addAlarm: async (alarmData) => {
        const now = new Date().toISOString();
        const newAlarm: Alarm = {
          ...alarmData,
          id: uuid(),
          created_at: now,
          updated_at: now,
        };

        // Optimistic update
        set((state) => ({ alarms: [...state.alarms, newAlarm] }));

        try {
          const { error } = await supabase.from("alarms").insert(newAlarm);
          if (error) throw error;
        } catch (err) {
          // Rollback on error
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

        // Optimistic update
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, ...updated } : a
          ),
        }));

        try {
          const { error } = await supabase
            .from("alarms")
            .update(updated)
            .eq("id", id);
          if (error) throw error;
        } catch (err) {
          set({ alarms: prev }); // rollback
          console.error("Failed to update alarm:", err);
        }
      },

      deleteAlarm: async (id) => {
        const prev = get().alarms;

        set((state) => ({
          alarms: state.alarms.filter((a) => a.id !== id),
        }));

        try {
          const { error } = await supabase.from("alarms").delete().eq("id", id);
          if (error) throw error;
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
