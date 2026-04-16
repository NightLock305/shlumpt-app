import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { Schedule, ScheduleException, ScheduleType, DayOfWeek, ExceptionType } from "@/models/types";
import { supabase, withAuthRetry } from "@/lib/supabase";

interface ScheduleState {
  schedules: Schedule[];
  exceptions: ScheduleException[];
  loading: boolean;

  fetchSchedules: () => Promise<void>;
  addSchedule: (schedule: Omit<Schedule, "id" | "created_at" | "updated_at">) => Promise<Schedule>;
  updateSchedule: (id: string, updates: Partial<Schedule>) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;

  fetchExceptions: (scheduleId: string) => Promise<void>;
  addException: (exception: Omit<ScheduleException, "id">) => Promise<void>;
  removeException: (id: string) => Promise<void>;

  getScheduleById: (id: string) => Schedule | undefined;
  getExceptionsForSchedule: (scheduleId: string) => ScheduleException[];
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      schedules: [],
      exceptions: [],
      loading: false,

      fetchSchedules: async () => {
        set({ loading: true });
        try {
          const { data, error } = await withAuthRetry(() =>
            supabase
              .from("schedules")
              .select("*")
              .order("created_at", { ascending: false })
          );

          if (error) throw error;
          if (data) set({ schedules: data as Schedule[] });
        } catch (err) {
          console.error("Failed to fetch schedules:", err);
        } finally {
          set({ loading: false });
        }
      },

      addSchedule: async (scheduleData) => {
        const now = new Date().toISOString();
        const newSchedule: Schedule = {
          ...scheduleData,
          id: Crypto.randomUUID(),
          created_at: now,
          updated_at: now,
        };

        set((state) => ({ schedules: [...state.schedules, newSchedule] }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("schedules").insert(newSchedule)
          );
          if (error) throw error;
        } catch (err) {
          set((state) => ({
            schedules: state.schedules.filter((s) => s.id !== newSchedule.id),
          }));
          console.error("Failed to add schedule:", err);
        }

        return newSchedule;
      },

      updateSchedule: async (id, updates) => {
        const prev = get().schedules;
        const updated = { ...updates, updated_at: new Date().toISOString() };

        set((state) => ({
          schedules: state.schedules.map((s) =>
            s.id === id ? { ...s, ...updated } : s
          ),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("schedules").update(updated).eq("id", id)
          );
          if (error) throw error;
        } catch (err) {
          set({ schedules: prev });
          console.error("Failed to update schedule:", err);
        }
      },

      deleteSchedule: async (id) => {
        const prev = get().schedules;

        set((state) => ({
          schedules: state.schedules.filter((s) => s.id !== id),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("schedules").delete().eq("id", id)
          );
          if (error) throw error;
        } catch (err) {
          set({ schedules: prev });
          console.error("Failed to delete schedule:", err);
        }
      },

      fetchExceptions: async (scheduleId) => {
        try {
          const { data, error } = await withAuthRetry(() =>
            supabase
              .from("schedule_exceptions")
              .select("*")
              .eq("schedule_id", scheduleId)
          );

          if (error) throw error;
          if (data) {
            set((state) => ({
              exceptions: [
                ...state.exceptions.filter((e) => e.schedule_id !== scheduleId),
                ...(data as ScheduleException[]),
              ],
            }));
          }
        } catch (err) {
          console.error("Failed to fetch exceptions:", err);
        }
      },

      addException: async (exceptionData) => {
        const newException: ScheduleException = {
          ...exceptionData,
          id: Crypto.randomUUID(),
        };

        set((state) => ({ exceptions: [...state.exceptions, newException] }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("schedule_exceptions").insert(newException)
          );
          if (error) throw error;
        } catch (err) {
          set((state) => ({
            exceptions: state.exceptions.filter((e) => e.id !== newException.id),
          }));
          console.error("Failed to add exception:", err);
        }
      },

      removeException: async (id) => {
        const prev = get().exceptions;

        set((state) => ({
          exceptions: state.exceptions.filter((e) => e.id !== id),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("schedule_exceptions").delete().eq("id", id)
          );
          if (error) throw error;
        } catch (err) {
          set({ exceptions: prev });
          console.error("Failed to remove exception:", err);
        }
      },

      getScheduleById: (id) => get().schedules.find((s) => s.id === id),

      getExceptionsForSchedule: (scheduleId) =>
        get().exceptions.filter((e) => e.schedule_id === scheduleId),
    }),
    {
      name: "shlumpt-schedules",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
