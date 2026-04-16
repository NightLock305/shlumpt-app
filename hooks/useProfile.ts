import { useState, useEffect, useCallback } from "react";
import { supabase, withAuthRetry } from "@/lib/supabase";
import { useSession } from "./useSession";
import type { Profile, UserRank } from "@/models/types";

export function useProfile() {
  const { user } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await withAuthRetry(() =>
        supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()
      );

      if (error) throw error;
      if (data) setProfile(data as unknown as Profile);
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<Profile, "display_name" | "timezone">>) => {
      if (!user) return;

      const prev = profile;
      if (profile) setProfile({ ...profile, ...updates });

      try {
        const { error } = await withAuthRetry(() =>
          supabase
            .from("profiles")
            .update(updates)
            .eq("id", user.id)
        );
        if (error) throw error;
      } catch (err) {
        if (prev) setProfile(prev);
        console.error("Failed to update profile:", err);
      }
    },
    [user?.id, profile]
  );

  // Admin-only: update another user's rank
  const updateUserRank = useCallback(
    async (targetUserId: string, newRank: UserRank) => {
      if (!profile || profile.rank !== "admin") {
        console.error("Only admins can change user ranks");
        return false;
      }

      try {
        const { error } = await withAuthRetry(() =>
          supabase
            .from("profiles")
            .update({ rank: newRank })
            .eq("id", targetUserId)
        );
        if (error) throw error;
        return true;
      } catch (err) {
        console.error("Failed to update user rank:", err);
        return false;
      }
    },
    [profile?.rank]
  );

  return {
    profile,
    loading,
    rank: profile?.rank ?? "user",
    isAdmin: profile?.rank === "admin",
    isModerator: profile?.rank === "moderator" || profile?.rank === "admin",
    updateProfile,
    updateUserRank,
    refresh: fetchProfile,
  };
}
