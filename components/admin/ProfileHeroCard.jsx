import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ProfileHeroCard({
  name,
  email,
  roleLabel,
  meta,
  icon = "shield-account",
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <MaterialCommunityIcons name={icon} size={36} color={colors.accent} />
      </View>
      <View style={styles.info}>
        <View style={styles.rolePill}>
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email}</Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      padding: 18,
      borderRadius: 22,
      marginBottom: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    info: {
      flex: 1,
      marginLeft: 16,
    },
    rolePill: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      marginBottom: 8,
    },
    roleText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
    name: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
    },
    email: {
      color: colors.textSecondary,
      marginTop: 4,
      fontSize: 13,
      fontWeight: "500",
    },
    meta: {
      color: colors.textMuted,
      marginTop: 6,
      ...Typography.caption,
      fontWeight: "500",
      textTransform: "none",
      letterSpacing: 0,
    },
  });
