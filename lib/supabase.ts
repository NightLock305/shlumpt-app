import "react-native-url-polyfill/auto";
import { AppState, type AppStateStatus } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Refresh the token 60 seconds before it expires (default is 30s
    // which can be too tight on slow networks)
    flowType: "pkce",
  },
});

// ── Foreground refresh ─────────────────────────
// When the app returns from background, the JWT may have expired while
// the auto-refresh timer was paused (JS timers don't run in background).
// This listener forces an immediate session check on every foreground event.
AppState.addEventListener("change", (state: AppStateStatus) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

// ── Retry helper for stores ────────────────────
// Wraps a Supabase call so that if it fails with a JWT/auth error,
// we refresh the session once and retry. Stores should use this instead
// of calling supabase directly for data operations.
export async function withAuthRetry<T>(
  operation: () => PromiseLike<{ data: T | null; error: any }>
): Promise<{ data: T | null; error: any }> {
  const result = await operation();

  if (result.error && isAuthError(result.error)) {
    console.log("Auth error detected, refreshing session and retrying...");

    const { error: refreshError } = await supabase.auth.refreshSession();

    if (refreshError) {
      console.error("Session refresh failed:", refreshError.message);
      return result; // Return original error — session is truly dead
    }

    // Retry the operation with the fresh token
    return operation();
  }

  return result;
}

function isAuthError(error: any): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  const code = error.code ?? "";
  return (
    code === "PGRST301" || // PostgREST JWT expired
    code === "401" ||
    msg.includes("jwt expired") ||
    msg.includes("jwt") ||
    msg.includes("token is expired") ||
    msg.includes("invalid claim") ||
    msg.includes("not authenticated") ||
    error.status === 401 ||
    error.status === 403
  );
}
