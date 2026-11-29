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
import AppDecor from "../shared/AppDecor";
import Colors from "../../constants/Colors";

/** Shared layout wrapper for Settings stack sub-screens. */
export default function SettingsSubScreen({
  title,
  subtitle,
  children,
  withKeyboardAvoiding = false,
}) {
  const router = useRouter();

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
          <MaterialCommunityIcons name="chevron-left" size={22} color={Colors.white} />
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
      colors={[Colors.backgroundStart, Colors.backgroundMiddle, Colors.backgroundEnd]}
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

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    paddingLeft: 8,
    borderRadius: 999,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 2,
  },
  backText: { color: Colors.white, fontSize: 14, fontWeight: "700" },
  header: { marginBottom: 20 },
  title: { color: Colors.white, fontSize: 26, fontWeight: "800", letterSpacing: 0.3 },
  subtitle: { color: Colors.textMuted, fontSize: 14, marginTop: 4 },
});
