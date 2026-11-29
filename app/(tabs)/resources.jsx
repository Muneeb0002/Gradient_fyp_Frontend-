import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ResourcesScreen() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="book-open-outline" size={64} color={colors.accent} />
        </View>
        <Text style={styles.title}>Library & Resources</Text>
        <Text style={styles.badge}>Coming Soon</Text>
        <Text style={styles.sub}>
          O-Level syllabus, past papers, and study resources — all in one place.
        </Text>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 30,
      paddingBottom: 80,
    },
    iconWrap: {
      width: 120,
      height: 120,
      borderRadius: 30,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 26,
      fontWeight: "800",
      textAlign: "center",
      marginBottom: 14,
    },
    badge: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: 1.2,
      textTransform: "uppercase",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 999,
      marginBottom: 18,
    },
    sub: {
      color: colors.textSecondary,
      fontSize: 15,
      textAlign: "center",
      lineHeight: 24,
    },
  });
