import { useState, useEffect, useCallback } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Refresh session and update state — used on mount and foreground
  const refreshSession = useCallback(async () => {
    try {
      const { data: { session: current } } = await supabase.auth.getSession();

      if (current) {
        // Check if token is close to expiry (within 5 minutes)
        const expiresAt = current.expires_at ?? 0;
        const nowSecs = Math.floor(Date.now() / 1000);
        const timeLeft = expiresAt - nowSecs;

        if (timeLeft < 300) {
          // Token expires in < 5 min — force refresh now
          const { data, error } = await supabase.auth.refreshSession();
          if (!error && data.session) {
            setSession(data.session);
            return;
          }
          // If refresh fails but we still have a current session,
          // use it until it actually expires
        }
      }

      setSession(current);
    } catch (err) {
      console.error("Session refresh error:", err);
    }
  }, []);

  useEffect(() => {
    // Initial session load
    refreshSession().finally(() => setLoading(false));

    // Listen for all auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        switch (event) {
          case "SIGNED_IN":
          case "TOKEN_REFRESHED":
            setSession(newSession);
            break;
          case "SIGNED_OUT":
            setSession(null);
            break;
          case "USER_UPDATED":
            setSession(newSession);
            break;
          default:
            setSession(newSession);
        }
      }
    );

    // When app comes back to foreground, verify the session is still valid
    const appStateSubscription = AppState.addEventListener(
      "change",
      (state: AppStateStatus) => {
        if (state === "active") {
          refreshSession();
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      appStateSubscription.remove();
    };
  }, [refreshSession]);

  return { session, loading, user: session?.user ?? null };
}
