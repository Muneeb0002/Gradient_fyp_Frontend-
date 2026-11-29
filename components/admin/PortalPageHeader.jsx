import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function PortalPageHeader({
  title,
  subtitle,
  onBack,
  showBack = true,
  icon = "shield-crown-outline",
  accent,
  rightAction,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const resolvedAccent = accent || colors.primary;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        {showBack && onBack ? (
          <TouchableOpacity activeOpacity={0.82} onPress={onBack} hitSlop={10}>
            <View style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={colors.textPrimary} />
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        {rightAction ?? <View style={styles.backPlaceholder} />}
      </View>

      <LinearGradient
        colors={[`${resolvedAccent}33`, colors.surface]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={[styles.iconRing, { borderColor: `${resolvedAccent}55` }]}>
          <MaterialCommunityIcons name={icon} size={28} color={resolvedAccent} />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </LinearGradient>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      marginBottom: 20,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 14,
    },
    backBtn: {
      width: 42,
      height: 42,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    backPlaceholder: {
      width: 42,
      height: 42,
    },
    hero: {
      flexDirection: "row",
      alignItems: "center",
      padding: 18,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    iconRing: {
      width: 56,
      height: 56,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
    },
    textBlock: {
      flex: 1,
      marginLeft: 14,
    },
    title: {
      color: colors.textPrimary,
      ...Typography.screenTitle,
      fontSize: 22,
    },
    subtitle: {
      color: colors.textSecondary,
      marginTop: 4,
      ...Typography.screenSubtitleCompact,
    },
  });
