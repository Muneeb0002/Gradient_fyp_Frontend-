import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/** `icon` = MaterialCommunityIcons name. */
export default function SubjectCard({ title, icon, onPress }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={styles.wrap}>
      <View style={styles.card}>
        <MaterialCommunityIcons name={icon} size={30} color={colors.accent} />
        <Text style={styles.title}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      width: "48%",
      marginBottom: 16,
    },
    card: {
      padding: 16,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    title: {
      color: colors.textPrimary,
      marginTop: 8,
      fontWeight: "600",
      fontSize: 14,
    },
  });
