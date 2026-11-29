import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import StartupSplash from "../components/startup/StartupSplash";
import {
  configureNotificationHandler,
  ensureDefaultNotificationChannel,
  registerAndSaveFcmToken,
  setupNotificationListeners,
} from "../lib/notifications";
import { PortalStudentsProvider } from "../src/context/PortalStudentsContext";
import { NOTIFICATIONS_QUERY_KEY } from "../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";
import "../global.css";

configureNotificationHandler();

try {
  SplashScreen.preventAutoHideAsync().catch(() => {});
} catch (_) {}

const queryClient = new QueryClient();

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const mode = useThemeStore((s) => s.mode);
  const styles = useThemedStyles(makeStyles);

  useEffect(() => {
    try {
      SplashScreen.preventAutoHideAsync().catch(() => {});
    } catch (_) {}
  }, []);

  useEffect(() => {
    void ensureDefaultNotificationChannel().catch(() => {});
    void registerAndSaveFcmToken().catch(() => {});

    const refreshNotifications = () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    };

    const cleanup = setupNotificationListeners({
      onReceive: refreshNotifications,
      onResponse: refreshNotifications,
    });
    return cleanup;
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <PortalStudentsProvider>
        <SafeAreaProvider>
          <StatusBar style={mode === "light" ? "dark" : "light"} />
          <View style={styles.root}>
            <Stack screenOptions={{ headerShown: false }} />
            {showSplash ? (
              <StartupSplash onFinish={() => setShowSplash(false)} />
            ) : null}
          </View>
        </SafeAreaProvider>
      </PortalStudentsProvider>
    </QueryClientProvider>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.backgroundStart,
    },
  });
