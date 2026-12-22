import api from "./api/axios.api.js";

/**
 * Save the device's native FCM token on the authenticated user record.
 */
export const saveFcmToken = async (fcmToken) => {
  const response = await api.post("/users/save-fcm-token", { fcmToken });
  return response.data;
};

/**
 * Clear the stored FCM token on the authenticated user record during logout.
 */
export const removeFcmToken = async () => {
  const response = await api.post("/users/remove-fcm-token", {}, { timeout: 3000 });
  return response.data;
};

/**
 * Fetch the authenticated user's notification inbox and unread count.
 */
export const fetchUserNotifications = async ({ page = 1, limit = 50 } = {}) => {
  const response = await api.get("/notifications", {
    params: { page, limit },
  });
  return response.data;
};

/**
 * Mark a single notification as read for the authenticated user.
 */
export const markNotificationRead = async (notificationId) => {
  const response = await api.patch(`/notifications/${notificationId}/read`);
  return response.data;
};

/**
 * Mark all notifications as read for the authenticated user.
 */
export const markAllNotificationsRead = async () => {
  const response = await api.patch("/notifications/read-all");
  return response.data;
};
