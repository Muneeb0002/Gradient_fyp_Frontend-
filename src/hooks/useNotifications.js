import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  fetchUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../notifications.api";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"];

function isRealJwt(token) {
  return typeof token === "string" && token.split(".").length === 3;
}

/**
 * Fetch the authenticated user's notifications and unread badge count.
 */
export function useNotifications(options = {}) {
  const [hasJwt, setHasJwt] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem("token")
      .then((token) => {
        if (active) setHasJwt(isRealJwt(token));
      })
      .catch(() => {
        if (active) setHasJwt(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enabled = Boolean(hasJwt && (options.enabled ?? true));

  const query = useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => fetchUserNotifications({ page: 1, limit: 50 }),
    enabled,
    staleTime: 20 * 1000,
    refetchOnWindowFocus: false,
  });

  const notifications = Array.isArray(query.data?.notifications)
    ? query.data.notifications
    : [];
  const unreadCount =
    typeof query.data?.unreadCount === "number"
      ? query.data.unreadCount
      : notifications.filter((item) => !item?.isRead).length;

  return {
    ...query,
    hasJwt,
    notifications,
    unreadCount,
  };
}

/**
 * Mark a single notification as read and sync the cached inbox state.
 */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (res, notificationId) => {
      queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, (prev) => {
        if (!prev || !Array.isArray(prev.notifications)) return prev;
        let decremented = false;
        const nextNotifications = prev.notifications.map((item) => {
          if (item?._id !== notificationId) return item;
          if (!item.isRead) decremented = true;
          return res?.notification ?? { ...item, isRead: true };
        });
        const nextUnread =
          typeof res?.unreadCount === "number"
            ? res.unreadCount
            : Math.max(0, (prev.unreadCount ?? 0) - (decremented ? 1 : 0));

        return {
          ...prev,
          notifications: nextNotifications,
          unreadCount: nextUnread,
        };
      });
    },
    onError: () => {
      /* Handled gracefully in inbox modal without interrupting the user. */
    },
  });
}

/**
 * Mark every notification for the current user as read.
 */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: (res) => {
      queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, (prev) => {
        if (!prev || !Array.isArray(prev.notifications)) return prev;
        return {
          ...prev,
          notifications: prev.notifications.map((item) => ({
            ...item,
            isRead: true,
          })),
          unreadCount:
            typeof res?.unreadCount === "number" ? res.unreadCount : 0,
        };
      });
    },
    onError: () => {
      /* Handled gracefully in inbox modal without interrupting the user. */
    },
  });
}

