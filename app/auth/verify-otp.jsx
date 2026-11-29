import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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
import { useResetPassword } from "../../src/hooks/useResetPassword";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [formData, setFormData] = useState({
    email: params.email || "",
    otp: "",
    newPassword: "",
  });

  const { mutate, isPending } = useResetPassword();
  const [errors, setErrors] = useState({ email: "", otp: "", newPassword: "" });
  const [serverError, setServerError] = useState("");

  const handleResetAction = () => {
    const { email, otp, newPassword } = formData;

    setServerError("");

    const nextErrors = { email: "", otp: "", newPassword: "" };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const otpRegex = /^\d{6}$/;
    const specialCharRegex = /[ #@$!%*?&]/;

    if (!email) nextErrors.email = "Email is required.";
    else if (!emailRegex.test(email)) nextErrors.email = "Enter a valid email address.";

    if (!otp) nextErrors.otp = "OTP is required.";
    else if (!otpRegex.test(otp)) nextErrors.otp = "OTP must be 6 digits.";

    if (!newPassword) nextErrors.newPassword = "New password is required.";
    else if (newPassword.length < 8) nextErrors.newPassword = "Minimum 8 characters required.";
    else if (!specialCharRegex.test(newPassword))
      nextErrors.newPassword = "Add a special character (@$!%*?&).";

    if (nextErrors.email || nextErrors.otp || nextErrors.newPassword) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ email: "", otp: "", newPassword: "" });

    mutate(formData, {
      onSuccess: (data) => {
        router.replace({
          pathname: "/auth/login",
          params: {
            authMessage: data?.message || "OTP verification successful",
          },
        });
      },
      onError: (err) => {
        const errorMsg = err.response?.data?.message || "Password reset failed.";
        setServerError(errorMsg);
      },
    });
  };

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
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>

            <Text style={styles.title}>Reset Password</Text>

            <Text style={styles.subtitle}>
              Enter your registered email, received OTP and set a new password.
            </Text>

            <View style={styles.card}>
              <InputField
                label="Email Address"
                placeholder="youremail@example.com"
                value={formData.email}
                onChangeText={(text) => {
                  setFormData({ ...formData, email: text });
                  setErrors((e) => ({ ...e, email: "" }));
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />

              <InputField
                label="OTP Code"
                placeholder="Enter 6-digit OTP"
                value={formData.otp}
                onChangeText={(text) => {
                  setFormData({ ...formData, otp: text });
                  setErrors((e) => ({ ...e, otp: "" }));
                }}
                keyboardType="number-pad"
                error={errors.otp}
              />

              <InputField
                label="New Password"
                placeholder="Enter new password"
                secureTextEntry
                value={formData.newPassword}
                onChangeText={(text) => {
                  setFormData({ ...formData, newPassword: text });
                  setErrors((e) => ({ ...e, newPassword: "" }));
                }}
                error={errors.newPassword}
              />

              {serverError ? (
                <Text style={styles.serverError}>{serverError}</Text>
              ) : null}

              <View style={{ marginTop: 24 }}>
                <PrimaryButton
                  title={isPending ? "Updating..." : "Update Password"}
                  handlePress={handleResetAction}
                  disabled={isPending}
                />
              </View>

              {isPending && (
                <ActivityIndicator color={colors.accent} size="small" style={{ marginTop: 16 }} />
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: { paddingHorizontal: 24, paddingVertical: 20 },
    backBtn: { marginBottom: 16 },
    title: { color: colors.accent, fontSize: 24, fontWeight: "700", marginBottom: 8 },
    subtitle: { color: colors.textSecondary, fontSize: 16, marginBottom: 24 },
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
      marginTop: 8,
      marginBottom: 8,
    },
  });
