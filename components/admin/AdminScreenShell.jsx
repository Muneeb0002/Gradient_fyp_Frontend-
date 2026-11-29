import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeStore } from "../../src/store/useThemeStore";
import AppDecor from "../shared/AppDecor";

export default function AdminScreenShell({
  children,
  scroll = true,
  refreshControl,
  contentStyle,
  edges = ["top", "left", "right"],
}) {
  const colors = useThemeStore((s) => s.colors);

  const body = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scroll, contentStyle]}
      refreshControl={refreshControl}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.scroll, styles.flex, contentStyle]}>{children}</View>
  );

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
      <SafeAreaView style={styles.safe} edges={edges}>
        {body}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingBottom: 40, paddingTop: 8 },
});
