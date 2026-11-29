import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PrimaryButton from "../components/auth/PrimaryButton";
import SecondaryButton from "../components/auth/SecondaryButton";
import AppDecor from "../components/shared/AppDecor";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe}>
        <View style={styles.topContent}>
          <Image
            source={require("../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={styles.title}
          >
            Smarter Answers, Better Grades
          </Text>

          <Text style={styles.subtitle}>
            AI-Powered Exam Intelligence
          </Text>

          <View style={styles.badgeRow}>
            {[
              { icon: "school-outline", label: "O Level" },
              { icon: "trophy-outline", label: "Exam-style" },
              { icon: "lightning-bolt-outline", label: "Fast help" },
            ].map((item) => (
              <View key={item.label} style={styles.badgePill}>
                <MaterialCommunityIcons
                  name={item.icon}
                  size={18}
                  color={colors.accent}
                />
                <Text style={styles.badgeText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <PrimaryButton
            title="Login"
            handlePress={() => router.push("/auth/login")}
          />
          <SecondaryButton
            title="Sign Up"
            handlePress={() => router.push("/auth/signup")}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    topContent: {
      alignItems: "center",
      marginTop: 16,
    },
    logo: {
      width: 192,
      height: 192,
    },
    title: {
      color: colors.accent,
      fontSize: 24,
      fontWeight: "700",
      textAlign: "center",
      marginTop: 8,
      width: "100%",
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 16,
      textAlign: "center",
      marginTop: 12,
      paddingHorizontal: 24,
    },
    badgeRow: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 12,
      marginTop: 32,
      flexWrap: "wrap",
      paddingHorizontal: 8,
    },
    badgePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 9999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    badgeText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    card: {
      marginBottom: 16,
      padding: 20,
      borderRadius: 24,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
  });
