import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import InputField from "../../components/auth/InputField.jsx";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import { useForgotPassword } from "../../src/hooks/useForgotPassword.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");

  const { mutate, isPending } = useForgotPassword();

  const handleSendOTP = () => {
    setServerError("");
    setEmailError("");

    if (!email) {
      setEmailError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }

    mutate(email, {
      onSuccess: () => {
        router.push({
          pathname: "auth/verify-otp",
          params: { email: email },
        });
      },
      onError: (err) => {
        setServerError(err.response?.data?.message || "Something went wrong");
      },
    });
  };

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
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>
            Enter your email to receive a password reset OTP
          </Text>
        </View>

        <InputField
          label="Email Address"
          placeholder="e.g. your.mail@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError("");
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          error={emailError}
        />

        <View style={styles.actions}>
          {serverError ? (
            <Text style={styles.serverError}>{serverError}</Text>
          ) : null}
          <PrimaryButton
            title={isPending ? "Sending..." : "Send OTP"}
            handlePress={handleSendOTP}
            disabled={isPending}
          />
        </View>

        {isPending ? (
          <AppLoader
            compact
            title="Sending OTP"
            subtitle="Please wait while we verify your email…"
          />
        ) : null}
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1, paddingHorizontal: 24, paddingVertical: 32 },
    backBtn: { marginBottom: 16 },
    header: { marginBottom: 32 },
    title: { color: colors.accent, fontSize: 24, fontWeight: "700" },
    subtitle: { color: colors.textSecondary, fontSize: 16, marginTop: 8 },
    actions: { marginTop: 24 },
    serverError: { color: colors.danger, fontWeight: "700", marginBottom: 12 },
  });
