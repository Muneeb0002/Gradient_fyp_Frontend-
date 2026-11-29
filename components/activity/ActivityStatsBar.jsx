import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ActivityStatsBar({ count, topics }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <LinearGradient
      colors={[colors.accentGradientStart, colors.accentGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.wrap}
    >
      <View style={styles.inner}>
        <View style={styles.stat}>
          <MaterialCommunityIcons
            name="message-text-clock-outline"
            size={22}
            color={colors.accent}
          />
          <View style={styles.statText}>
            <Text style={styles.statNum}>{count}</Text>
            <Text style={styles.statLabel}>Total chats</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <MaterialCommunityIcons
            name="folder-multiple-outline"
            size={22}
            color={colors.accent}
          />
          <View style={styles.statText}>
            <Text style={styles.statNum}>{topics}</Text>
            <Text style={styles.statLabel}>Topics</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: { borderRadius: 20, padding: 2, marginBottom: 18 },
    inner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stat: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
    statText: { flex: 1 },
    statNum: { color: colors.textPrimary, fontSize: 22, fontWeight: "800" },
    statLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 2,
    },
    divider: {
      width: 1,
      height: 40,
      backgroundColor: colors.cardBorder,
      marginHorizontal: 12,
    },
  });
