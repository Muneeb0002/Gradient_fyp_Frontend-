import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/**
 * Labelled panel for question / solution / output blocks.
 */
export default function SectionCard({
  label,
  icon = "text-box-outline",
  children,
  style,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={[styles.outer, style]}>
      <View style={styles.labelRow}>
        <MaterialCommunityIcons name={icon} size={18} color={colors.accent} />
        <Text style={styles.label}>{label}</Text>
      </View>
      {children}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    outer: {
      borderRadius: 20,
      padding: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    label: {
      marginLeft: 8,
      color: colors.accent,
      ...Typography.sectionLabel,
    },
  });
