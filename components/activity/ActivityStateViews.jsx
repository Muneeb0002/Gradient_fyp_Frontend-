import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import AppLoader from "../shared/AppLoader";

export function ActivityLoading({
  message = "Loading",
  subtitle,
  compact = false,
}) {
  return (
    <View style={compact ? { paddingVertical: 16 } : { paddingVertical: 48, paddingHorizontal: 24 }}>
      <AppLoader
        compact={compact}
        title={message}
        subtitle={subtitle || "Please wait a moment…"}
      />
    </View>
  );
}

export function ActivityError({ message, onRetry }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.center}>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons
          name="cloud-off-outline"
          size={36}
          color={colors.danger}
        />
      </View>
      <Text style={styles.errorTitle}>Could not load history</Text>
      <Text style={styles.errorMsg}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity activeOpacity={0.85} onPress={onRetry}>
          <View style={styles.retryBtn}>
            <Text style={styles.retryText}>Try again</Text>
          </View>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function ActivityEmpty({ title, subtitle, icon = "message-text-outline" }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.center}>
      <View style={[styles.iconCircle, { borderColor: colors.cardBorder }]}>
        <MaterialCommunityIcons name={icon} size={40} color={colors.accent} />
      </View>
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorMsg}>{subtitle}</Text>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    center: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 48,
      paddingHorizontal: 24,
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },
    errorTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
      textAlign: "center",
      marginBottom: 8,
    },
    errorMsg: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
      textAlign: "center",
    },
    retryBtn: {
      marginTop: 20,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 14,
      backgroundColor: colors.primary,
      borderWidth: 1,
      borderColor: colors.primaryDark,
    },
    retryText: { color: colors.buttonText, fontWeight: "800", fontSize: 14 },
  });
