import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/** `icon` = MaterialCommunityIcons name. */
export default function SubjectCard({ title, subtitle, icon, onPress }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.iconBadge}>
          <MaterialCommunityIcons name={icon} size={22} color={colors.accent} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      width: "48%",
      marginBottom: 12,
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    iconBadge: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    copy: {
      flex: 1,
      marginLeft: 10,
      minWidth: 0,
    },
    title: {
      color: colors.textPrimary,
      fontWeight: "700",
      fontSize: 14,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 2,
      fontWeight: "500",
    },
  });
