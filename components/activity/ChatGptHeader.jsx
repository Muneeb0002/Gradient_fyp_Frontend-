import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ChatGptHeader({
  onBack,
  title,
  subtitle,
  accentTitle = false,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.wrap}>
      <TouchableOpacity activeOpacity={0.7} onPress={onBack} hitSlop={12}>
        <View style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.textPrimary} />
        </View>
      </TouchableOpacity>
      <View style={styles.center}>
        <Text
          style={[styles.title, accentTitle && styles.titleAccent]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.backBtn} />
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 14,
      marginBottom: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.rowDivider,
    },
    backBtn: {
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
    },
    center: { flex: 1, alignItems: "center", paddingHorizontal: 8 },
    title: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      textAlign: "center",
    },
    titleAccent: {
      color: colors.accent,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
      textAlign: "center",
    },
  });
