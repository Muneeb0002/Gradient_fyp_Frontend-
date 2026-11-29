import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import InputField from "../../components/auth/InputField";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import { clearPendingSignup, getPendingSignup } from "../../lib/pendingSignup";
import { saveProfile } from "../../lib/storage";
import { useVerifyOtp } from "../../src/hooks/useVerifyOtp.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function SignupOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const emailParam = typeof params.email === "string" ? params.email : params.email?.[0] || "";

  const { mutate: verifyMutate, isPending } = useVerifyOtp();

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    const pending = getPendingSignup();
    if (!pending?.email) {
      router.replace("/auth/signup");
    }
  }, [router]);

  const handleVerifyAndCreate = () => {
    setServerError("");
    setOtpError("");

    const pending = getPendingSignup();
    if (!pending?.email) {
      router.replace("/auth/signup");
      return;
    }

    const otpRegex = /^\d{6}$/;
    if (!otp) {
      setOtpError("OTP is required.");
      return;
    }
    if (!otpRegex.test(otp)) {
      setOtpError("Enter the 6-digit code from your email.");
      return;
    }

    verifyMutate(
      {
        email: pending.email,
        otp: otp,
      },
      {
        onSuccess: async (data) => {
          const fullName = `${data.user.firstName} ${data.user.lastName}`.trim();

          await saveProfile({ displayName: fullName, email: data.user.email });
          clearPendingSignup();

          router.replace({
            pathname: "/onboarding",
            params: { authMessage: `Welcome ${data.user.firstName}!` },
          });
        },
        onError: (err) => {
          const errorMsg = err.response?.data?.message || "Invalid OTP. Please try again.";
          setServerError(errorMsg);
        },
      }
    );
  };

  const handleResend = () => {
    Alert.alert("Resend code", "OTP resent to your email.");
  };

  const handleBack = () => {
    clearPendingSignup();
    router.back();
  };

  const displayEmail = emailParam || getPendingSignup()?.email || "";

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Pressable onPress={handleBack} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.header}>
              <View style={styles.iconBox}>
                <Ionicons name="mail-outline" size={32} color={colors.accent} />
              </View>
              <Text style={styles.title}>Check your email</Text>
              <Text style={styles.subtitle}>
                We sent a 6-digit code to{" "}
                <Text style={styles.emailHighlight}>{displayEmail}</Text>.
              </Text>
            </View>

            <View style={styles.card}>
              <InputField
                label="Verification code"
                placeholder="000000"
                value={otp}
                onChangeText={(t) => {
                  const digits = t.replace(/\D/g, "").slice(0, 6);
                  setOtp(digits);
                  setOtpError("");
                }}
                keyboardType="number-pad"
                maxLength={6}
                error={otpError}
                editable={!isPending}
              />

              {serverError ? (
                <Text style={styles.serverError}>{serverError}</Text>
              ) : null}

              <PrimaryButton
                title={isPending ? "Verifying..." : "Verify & create account"}
                handlePress={handleVerifyAndCreate}
                disabled={isPending}
              />

              {isPending && (
                <ActivityIndicator color={colors.accent} size="small" style={{ marginTop: 16 }} />
              )}

              <Pressable
                onPress={handleResend}
                style={styles.resendWrap}
                disabled={isPending}
              >
                <Text style={styles.resendText}>Resend code</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 48 },
    backBtn: { marginBottom: 16 },
    header: { alignItems: "center", marginBottom: 24 },
    iconBox: {
      width: 64,
      height: 64,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
      backgroundColor: colors.accentSoft,
    },
    title: { color: colors.accent, fontSize: 24, fontWeight: "700", textAlign: "center" },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 16,
      textAlign: "center",
      marginTop: 8,
      paddingHorizontal: 8,
      lineHeight: 24,
    },
    emailHighlight: { color: colors.textPrimary, fontWeight: "700" },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 20,
      borderRadius: 24,
    },
    serverError: {
      color: colors.danger,
      fontWeight: "700",
      marginBottom: 10,
      textAlign: "center",
    },
    resendWrap: { marginTop: 24, alignItems: "center", paddingVertical: 8 },
    resendText: { color: colors.primary, fontWeight: "600" },
  });
