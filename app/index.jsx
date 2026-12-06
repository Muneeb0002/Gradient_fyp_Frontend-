import { useRouter } from "expo-router";
import { useCallback } from "react";
import IntroSplash from "../components/startup/IntroSplash";

export default function IndexScreen() {
  const router = useRouter();

  const handleFinish = useCallback(() => {
    router.replace("/welcome");
  }, [router]);

  return <IntroSplash onFinish={handleFinish} />;
}
