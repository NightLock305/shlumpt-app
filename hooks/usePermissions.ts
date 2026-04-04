import { useState, useEffect, useCallback } from "react";
import * as Notifications from "expo-notifications";
import { getCalendarPermissionStatus, requestCalendarPermission } from "@/services/calendar";

interface PermissionState {
  notifications: boolean;
  calendar: boolean;
  loading: boolean;
  requestNotifications: () => Promise<boolean>;
  requestCalendar: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function usePermissions(): PermissionState {
  const [notifications, setNotifications] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { status: notifStatus } = await Notifications.getPermissionsAsync();
      setNotifications(notifStatus === "granted");

      const calStatus = await getCalendarPermissionStatus();
      setCalendar(calStatus);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const requestNotifications = useCallback(async () => {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowSound: true,
        allowBadge: false,
      },
    });
    const granted = status === "granted";
    setNotifications(granted);
    return granted;
  }, []);

  const requestCalendarPerms = useCallback(async () => {
    const granted = await requestCalendarPermission();
    setCalendar(granted);
    return granted;
  }, []);

  return {
    notifications,
    calendar,
    loading,
    requestNotifications,
    requestCalendar: requestCalendarPerms,
    refresh,
  };
}
