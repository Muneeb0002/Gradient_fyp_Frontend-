import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

export default function SettingsAboutScreen() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <SettingsSubScreen
      title="About"
      subtitle="Application information and details"
    >
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="information-outline" size={18} color={colors.accent} />
          <Text style={styles.cardTitle}>About</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>App</Text>
          <Text style={styles.infoValue}>GRADIANT</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>Focus</Text>
          <Text style={styles.infoValue}>O-Level Excellence</Text>
        </View>
      </View>
    </SettingsSubScreen>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      borderRadius: 22,
      padding: 18,
      marginBottom: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
    cardTitle: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    infoLabel: { color: colors.textMuted, fontSize: 14 },
    infoValue: { color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  });
