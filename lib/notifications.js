import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { removeFcmToken, saveFcmToken } from "../src/notifications.api";

const DEFAULT_CHANNEL_ID = "default";
const ANDROID_IMPORTANCE_MAX = 7; // Notifications.AndroidImportance.MAX
let handlerConfigured = false;
let registrationInFlight = null;

function isRealAuthToken(token) {
  return typeof token === "string" && token.split(".").length === 3;
}

/**
 * Configure foreground notification presentation once for native platforms.
 */
export function configureNotificationHandler() {
  if (Platform.OS === "web" || handlerConfigured) return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Ensure the Android "default" notification channel exists to match backend FCM payloads.
 */
export async function ensureDefaultNotificationChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: "Default",
    importance: ANDROID_IMPORTANCE_MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#3FB7A8",
  });
}

/**
 * Request notification permissions and fetch the raw native FCM/APNs device push token.
 */
export async function getFcmDeviceToken() {
  if (Platform.OS === "web") return null;

  if (!Device.isDevice) {
    console.log("[Notifications] Push tokens require a physical device.");
    return null;
  }

  await ensureDefaultNotificationChannel();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("[Notifications] Notification permission not granted.");
    return null;
  }

  const tokenResponse = await Notifications.getDevicePushTokenAsync();
  return typeof tokenResponse?.data === "string" ? tokenResponse.data : null;
}

/**
 * Register the device FCM token and sync it with the backend when a valid JWT exists.
 */
export async function registerAndSaveFcmToken() {
  if (Platform.OS === "web") return null;
  if (registrationInFlight) return registrationInFlight;

  registrationInFlight = (async () => {
    try {
      const authToken = await AsyncStorage.getItem("token");
      if (!isRealAuthToken(authToken)) return null;

      const fcmToken = await getFcmDeviceToken();
      if (!fcmToken) return null;

      await saveFcmToken(fcmToken);
      return fcmToken;
    } catch (error) {
      console.warn(
        "[Notifications] Failed to register/save FCM token:",
        error?.message || error,
      );
      return null;
    } finally {
      registrationInFlight = null;
    }
  })();

  return registrationInFlight;
}

/**
 * Remove the stored FCM token from the backend before clearing the local JWT.
 */
export async function unregisterFcmToken() {
  if (Platform.OS === "web") return;
  try {
    const authToken = await AsyncStorage.getItem("token");
    if (!isRealAuthToken(authToken)) return;
    await removeFcmToken();
  } catch (error) {
    console.warn(
      "[Notifications] Failed to remove FCM token:",
      error?.message || error,
    );
  }
}

/**
 * Attach foreground, tap, and push-token refresh listeners and return an unsubscribe cleanup.
 */
export function setupNotificationListeners({ onReceive, onResponse } = {}) {
  if (Platform.OS === "web") return () => {};

  const receiveSub = Notifications.addNotificationReceivedListener((notification) => {
    console.log(
      "[Notifications] Received:",
      notification?.request?.content?.title || notification?.request?.identifier,
    );
    onReceive?.(notification);
  });

  const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response?.notification?.request?.content?.data;
    console.log("[Notifications] Tapped:", data || {});
    onResponse?.(response);
  });

  const tokenSub = Notifications.addPushTokenListener(async (tokenInfo) => {
    try {
      const authToken = await AsyncStorage.getItem("token");
      if (isRealAuthToken(authToken) && typeof tokenInfo?.data === "string") {
        await saveFcmToken(tokenInfo.data);
      }
    } catch (error) {
      console.warn(
        "[Notifications] Failed to sync refreshed push token:",
        error?.message || error,
      );
    }
  });

  Notifications.getLastNotificationResponseAsync()
    .then((lastResponse) => {
      if (lastResponse) {
        onResponse?.(lastResponse);
      }
    })
    .catch(() => {});

  return () => {
    receiveSub.remove();
    responseSub.remove();
    tokenSub.remove();
  };
}

