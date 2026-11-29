import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/** Same logout row as Settings → student app theme */
export default function AppLogoutButton({ onPress, label = "Logout" }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={styles.wrap}>
      <View style={styles.logoutBtn}>
        <View style={styles.logoutInner}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>{label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      marginTop: 28,
    },
    logoutBtn: {
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      backgroundColor: colors.dangerSoft,
      overflow: "hidden",
    },
    logoutInner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 15,
      gap: 10,
    },
    logoutText: {
      color: colors.danger,
      fontSize: 16,
      fontWeight: "800",
    },
  });
