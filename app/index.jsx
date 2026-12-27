import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import IntroSplash from "../components/startup/IntroSplash";
import { AUTH_KEYS } from "../lib/authSession";

export default function IndexScreen() {
  const router = useRouter();

  const handleFinish = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem(AUTH_KEYS.TOKEN);
      router.replace(token ? "/(tabs)" : "/auth/login");
    } catch {
      router.replace("/auth/login");
    }
  }, [router]);

  return <IntroSplash onFinish={handleFinish} />;
}
