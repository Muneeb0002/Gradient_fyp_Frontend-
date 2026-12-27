import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import BottomNavBar from "../components/shared/BottomNavBar";
import { GlobalToast } from "../components/shared/AppToast";
import {
  configureNotificationHandler,
  ensureDefaultNotificationChannel,
  registerAndSaveFcmToken,
  setupNotificationListeners,
} from "../lib/notifications";
import { NOTIFICATIONS_QUERY_KEY } from "../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";
import "../global.css";

configureNotificationHandler();

try {
  SplashScreen.preventAutoHideAsync().catch(() => {});
} catch (_) {}

const queryClient = new QueryClient();

export default function RootLayout() {
  const mode = useThemeStore((s) => s.mode);
  const styles = useThemedStyles(makeStyles);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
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
      <SafeAreaProvider>
        <StatusBar style={mode === "light" ? "dark" : "light"} />
        <View style={styles.root}>
          <View style={styles.stackWrap}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" options={{ animation: "fade" }} />
              <Stack.Screen name="welcome" options={{ animation: "fade" }} />
            </Stack>
          </View>
          <BottomNavBar />
        </View>
        <GlobalToast />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.backgroundStart,
    },
    stackWrap: {
      flex: 1,
    },
  });
