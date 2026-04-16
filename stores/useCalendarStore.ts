import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { CalendarEvent } from "@/models/types";
import { supabase, withAuthRetry } from "@/lib/supabase";

interface CalendarState {
  events: CalendarEvent[];
  loading: boolean;

  fetchEvents: () => Promise<void>;
  addEvent: (event: Omit<CalendarEvent, "id" | "created_at" | "updated_at">) => Promise<CalendarEvent>;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  getEventById: (id: string) => CalendarEvent | undefined;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set, get) => ({
      events: [],
      loading: false,

      fetchEvents: async () => {
        set({ loading: true });
        try {
          const { data, error } = await withAuthRetry(() =>
            supabase
              .from("calendar_events")
              .select("*")
              .order("start_time", { ascending: true })
          );

          if (error) throw error;
          if (data) set({ events: data as CalendarEvent[] });
        } catch (err) {
          console.error("Failed to fetch calendar events:", err);
        } finally {
          set({ loading: false });
        }
      },

      addEvent: async (eventData) => {
        const now = new Date().toISOString();
        const newEvent: CalendarEvent = {
          ...eventData,
          id: Crypto.randomUUID(),
          created_at: now,
          updated_at: now,
        };

        set((state) => ({ events: [...state.events, newEvent] }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("calendar_events").insert(newEvent)
          );
          if (error) throw error;
        } catch (err) {
          set((state) => ({
            events: state.events.filter((e) => e.id !== newEvent.id),
          }));
          console.error("Failed to add event:", err);
        }

        return newEvent;
      },

      updateEvent: async (id, updates) => {
        const prev = get().events;
        const updated = { ...updates, updated_at: new Date().toISOString() };

        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, ...updated } : e
          ),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("calendar_events").update(updated).eq("id", id)
          );
          if (error) throw error;
        } catch (err) {
          set({ events: prev });
          console.error("Failed to update event:", err);
        }
      },

      deleteEvent: async (id) => {
        const prev = get().events;

        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        }));

        try {
          const { error } = await withAuthRetry(() =>
            supabase.from("calendar_events").delete().eq("id", id)
          );
          if (error) throw error;
        } catch (err) {
          set({ events: prev });
          console.error("Failed to delete event:", err);
        }
      },

      getEventById: (id) => get().events.find((e) => e.id === id),
    }),
    {
      name: "shlumpt-calendar",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
