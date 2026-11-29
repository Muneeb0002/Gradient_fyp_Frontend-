import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import AppDecor from "../shared/AppDecor";

/** Shared layout wrapper for Settings stack sub-screens. */
export default function SettingsSubScreen({
  title,
  subtitle,
  children,
  withKeyboardAvoiding = false,
}) {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const content = (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.back()}
        style={{ alignSelf: "flex-start", marginBottom: 18 }}
      >
        <View style={styles.backPill}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={colors.textPrimary} />
          <Text style={styles.backText}>Back</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {children}
      <View style={{ height: 32 }} />
    </ScrollView>
  );

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        {withKeyboardAvoiding ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
          >
            {content}
          </KeyboardAvoidingView>
        ) : (
          content
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
    backPill: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
      paddingHorizontal: 12,
      paddingLeft: 8,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      gap: 2,
    },
    backText: { color: colors.textPrimary, fontSize: 14, fontWeight: "700" },
    header: { marginBottom: 20 },
    title: { color: colors.textPrimary, fontSize: 26, fontWeight: "800", letterSpacing: 0.3 },
    subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
  });
