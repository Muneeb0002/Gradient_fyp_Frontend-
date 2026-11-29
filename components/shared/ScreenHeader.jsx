import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/**
 * Consistent hero for subject / tool screens: back pill, icon, title, subtitle, accent bar.
 */
export default function ScreenHeader({
  onBack,
  title,
  subtitle,
  icon,
  compact = false,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={onBack}
        hitSlop={8}
        style={{ alignSelf: "flex-start", marginBottom: 18 }}
      >
        <View style={styles.backPill}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={22}
            color={colors.textPrimary}
          />
          <Text style={styles.backText}>Back</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.titleRow}>
        <View style={[styles.iconBox, compact && styles.iconBoxCompact]}>
          <MaterialCommunityIcons
            name={icon}
            size={compact ? 22 : 28}
            color={colors.accent}
          />
        </View>
        <View style={styles.titleTextCol}>
          <Text style={[styles.title, compact && styles.titleCompact]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, compact && styles.subtitleCompact]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={[styles.accentBar, compact && styles.accentBarCompact]} />
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      marginBottom: 8,
    },
    wrapCompact: {
      marginBottom: 4,
    },
    backPill: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    backText: {
      marginLeft: 4,
      color: colors.textSecondary,
      ...Typography.back,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    iconBox: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 8,
        },
        android: { elevation: 3 },
      }),
    },
    titleTextCol: {
      flex: 1,
      paddingTop: 2,
      marginLeft: 14,
    },
    title: {
      color: colors.textPrimary,
      ...Typography.screenTitle,
    },
    titleCompact: {
      ...Typography.screenTitleCompact,
    },
    subtitle: {
      color: colors.textSecondary,
      ...Typography.screenSubtitle,
      marginTop: 6,
    },
    subtitleCompact: {
      ...Typography.screenSubtitleCompact,
      marginTop: 4,
    },
    iconBoxCompact: {
      width: 44,
      height: 44,
      borderRadius: 14,
    },
    accentBar: {
      width: 48,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.primary,
      marginTop: 14,
      marginLeft: 66,
    },
    accentBarCompact: {
      marginTop: 10,
      marginLeft: 58,
      width: 40,
    },
  });
