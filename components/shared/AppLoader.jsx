import { ActivityIndicator, Platform, StyleSheet, Text, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function AppLoader({
  title = "Loading",
  subtitle,
  compact = false,
  inline = false,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  if (inline) {
    return (
      <View style={styles.inlineWrap}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={styles.inlineTitle}>{title}</Text>
        {subtitle ? <Text style={styles.inlineSub}>{subtitle}</Text> : null}
      </View>
    );
  }

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.card}>
        <View style={styles.iconRing}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
      </View>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    inlineWrap: {
      alignItems: "center",
      paddingVertical: 16,
      gap: 8,
    },
    inlineTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
      textAlign: "center",
    },
    inlineSub: {
      color: colors.textMuted,
      fontSize: 12,
      textAlign: "center",
      lineHeight: 17,
    },
    wrap: {
      marginTop: 28,
      paddingVertical: 20,
      alignItems: "center",
    },
    wrapCompact: { marginTop: 16, paddingVertical: 12 },
    card: {
      width: "100%",
      alignItems: "center",
      paddingVertical: 28,
      paddingHorizontal: 24,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
        },
        android: { elevation: 3 },
      }),
    },
    iconRing: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      marginTop: 20,
      color: colors.textPrimary,
      textAlign: "center",
      ...Typography.body,
      fontWeight: "700",
      fontSize: 16,
    },
    subtitle: {
      marginTop: 8,
      color: colors.textMuted,
      textAlign: "center",
      ...Typography.caption,
      lineHeight: 18,
      paddingHorizontal: 12,
    },
    dotsRow: {
      flexDirection: "row",
      gap: 6,
      marginTop: 18,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
      opacity: 0.35,
    },
    dot1: { opacity: 1 },
    dot2: { opacity: 0.65 },
    dot3: { opacity: 0.35 },
  });
