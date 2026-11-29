import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/**
 * Large paper / section picker card — matches Economics hub (Paper 1 / Paper 2).
 */
export default function EconomicsModeCard({
  onPress,
  badge,
  title,
  subtitle,
  hint,
  icon = "chart-line",
  minHeight = 220,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={{ width: "100%" }}>
      <View style={styles.modeCard}>
        <LinearGradient
          colors={[colors.accentGradientStart, colors.accentGradientEnd]}
          style={[styles.modeCardInner, { minHeight }]}
        >
          <View style={styles.modeIconWrap}>
            <MaterialCommunityIcons name={icon} size={32} color={colors.accent} />
          </View>
          {badge ? (
            <View style={styles.modeBadge}>
              <Text style={styles.modeBadgeText}>{badge}</Text>
            </View>
          ) : null}
          <Text style={styles.modeTitle}>{title}</Text>
          {subtitle ? <Text style={styles.modeSubtitle}>{subtitle}</Text> : null}
          {hint ? <Text style={styles.modeHint}>{hint}</Text> : null}
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    modeCard: {
      width: "100%",
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
    },
    modeCardInner: {
      padding: 18,
      justifyContent: "space-between",
    },
    modeIconWrap: {
      width: 54,
      height: 54,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    modeBadge: {
      alignSelf: "flex-start",
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginBottom: 8,
    },
    modeBadgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    modeTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "900",
    },
    modeSubtitle: {
      marginTop: 6,
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      lineHeight: 18,
    },
    modeHint: {
      marginTop: 8,
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      fontWeight: "600",
      minHeight: 36,
    },
  });
