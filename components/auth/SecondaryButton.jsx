import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useThemedStyles } from "../../src/store/useThemeStore";

export default function SecondaryButton({ title, handlePress, noMargin = false }) {
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      style={[styles.base, noMargin ? styles.noMargin : styles.withMargin]}
    >
      <Text style={styles.label}>{title}</Text>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    base: {
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    withMargin: { marginBottom: 12 },
    noMargin: { marginBottom: 0 },
    label: { color: colors.textPrimary, fontSize: 16, fontWeight: "600" },
  });
