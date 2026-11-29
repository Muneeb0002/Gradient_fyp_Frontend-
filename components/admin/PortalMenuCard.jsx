import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function PortalMenuCard({
  title,
  subtitle,
  icon,
  onPress,
  badge,
  showChevron = true,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      <View style={styles.card}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name={icon} size={24} color={colors.accent} />
        </View>
        <View style={styles.textCol}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {showChevron ? (
          <View style={styles.chevronBox}>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textMuted}
            />
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderRadius: 18,
      marginBottom: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    iconBox: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    textCol: {
      flex: 1,
      marginLeft: 14,
      marginRight: 6,
      minWidth: 0,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 8,
    },
    title: {
      color: colors.textPrimary,
      ...Typography.sectionTitle,
      fontSize: 15,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
      fontWeight: "500",
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
    },
    badgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    chevronBox: {
      width: 28,
      height: 28,
      alignItems: "center",
      justifyContent: "center",
    },
  });
