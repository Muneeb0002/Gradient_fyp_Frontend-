import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export const MANAGEMENT_TILE_HEIGHT = 136;

export default function ManagementTile({
  title,
  subtitle,
  icon,
  count,
  colors: gradientColors,
  onPress,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const resolvedGradient = gradientColors || [colors.surfaceAlt, colors.surface];

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.wrap}>
      <LinearGradient colors={resolvedGradient} style={styles.card}>
        <View style={styles.top}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name={icon} size={22} color={colors.accent} />
          </View>
          {count != null ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{count}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      width: "100%",
      height: MANAGEMENT_TILE_HEIGHT,
    },
    card: {
      flex: 1,
      height: MANAGEMENT_TILE_HEIGHT,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    top: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
    },
    badge: {
      minWidth: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 6,
      backgroundColor: colors.primary,
    },
    badgeText: {
      color: colors.buttonText,
      fontSize: 11,
      fontWeight: "800",
    },
    title: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 4,
      lineHeight: 14,
      fontWeight: "500",
      flex: 1,
    },
  });
