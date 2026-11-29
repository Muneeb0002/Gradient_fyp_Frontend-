import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemedStyles } from "../../src/store/useThemeStore";

/** ChatGPT-style flat history row */
export default function ChatSidebarRow({ item, onPress, isLast }) {
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
      <View style={[styles.row, !isLast && styles.border]}>
        <View style={styles.textBlock}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.preview} numberOfLines={1}>
            {item.preview}
          </Text>
        </View>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingVertical: 14,
      paddingHorizontal: 4,
      gap: 12,
    },
    border: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.rowDivider,
    },
    textBlock: { flex: 1, minWidth: 0 },
    title: {
      color: colors.accent,
      fontSize: 15,
      fontWeight: "700",
      lineHeight: 20,
    },
    preview: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
      marginTop: 3,
    },
    time: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "500",
      marginTop: 2,
      minWidth: 52,
      textAlign: "right",
    },
  });
