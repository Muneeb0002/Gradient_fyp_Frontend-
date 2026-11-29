import BroadcastNotificationScreen from "../../components/admin/BroadcastNotificationScreen";
import { useThemeStore } from "../../src/store/useThemeStore";

export default function AdminBroadcastScreen() {
  const colors = useThemeStore((s) => s.colors);
  return <BroadcastNotificationScreen accent={colors.primary} />;
}

