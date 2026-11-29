import { StyleSheet, View } from "react-native";
import { useThemedStyles } from "../../src/store/useThemeStore";

/** Soft blobs — same vibe as tour / onboarding (non-interactive). */
export default function AppDecor() {
  const styles = useThemedStyles(makeStyles);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    blobTop: {
      position: "absolute",
      top: -60,
      right: -40,
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: colors.primary,
      opacity: 0.08,
    },
    blobBottom: {
      position: "absolute",
      bottom: 100,
      left: -50,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: colors.accent,
      opacity: 0.06,
    },
  });
