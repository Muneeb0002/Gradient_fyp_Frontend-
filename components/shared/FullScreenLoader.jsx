import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeStore } from "../../src/store/useThemeStore";
import AppDecor from "./AppDecor";
import AppLoader from "./AppLoader";

export default function FullScreenLoader({
  title = "Loading",
  subtitle = "Please wait a moment…",
}) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={styles.root}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <AppLoader title={title} subtitle={subtitle} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: "center", paddingHorizontal: 22 },
});
