import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/** Home / dashboard section row — "Your subjects", "Chats", etc. */
export default function SectionHeading({
  title,
  icon,
  onViewAll,
  viewAllLabel = "View all",
  style,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={[styles.row, style]}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.accent} />
      <Text style={styles.title}>{title}</Text>
      {onViewAll ? (
        <TouchableOpacity activeOpacity={0.8} onPress={onViewAll} hitSlop={8}>
          <Text style={styles.viewAll}>{viewAllLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    title: {
      marginLeft: 8,
      flex: 1,
      color: colors.accent,
      ...Typography.sectionTitle,
    },
    viewAll: {
      color: colors.textMuted,
      ...Typography.buttonSmall,
    },
  });
