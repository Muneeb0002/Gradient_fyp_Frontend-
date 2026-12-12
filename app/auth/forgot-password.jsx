import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import { useForgotPassword } from "../../src/hooks/useForgotPassword.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { mutate, isPending } = useForgotPassword();

  const handleBackToLogin = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/auth/login");
    }
  };

  const handleSendOTP = () => {
    if (isPending) return;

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
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom", "left", "right"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.topHeader}>
              <Pressable
                onPress={handleBackToLogin}
                hitSlop={8}
                style={styles.backBtn}
              >
                <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.brandTitle}>Gradiant</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.mainContent}>
              <View style={styles.iconBadge}>
                <Ionicons
                  name="finger-print-outline"
                  size={30}
                  color={colors.accent}
                />
              </View>

              <Text style={styles.title}>
                Forgot Your Password{"\n"}and Continue
              </Text>

              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    isFocused && styles.inputBoxFocused,
                    emailError && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={isFocused ? colors.accent : colors.textMuted}
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Enter your email"
                    placeholderTextColor={colors.textMuted}
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      setEmailError("");
                      if (serverError) setServerError("");
                    }}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isPending}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOTP}
                    style={styles.input}
                  />
                </View>
                {emailError ? (
                  <Text style={styles.fieldError}>{emailError}</Text>
                ) : null}
              </View>

              {serverError ? (
                <View style={styles.serverErrorBox}>
                  <Text style={styles.serverErrorText}>{serverError}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleSendOTP}
                disabled={isPending}
                style={[styles.submitOuter, isPending && styles.buttonDisabled]}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGradient}
                >
                  {isPending ? (
                    <>
                      <ActivityIndicator size="small" color={colors.buttonText} />
                      <Text style={styles.submitText}>Sending...</Text>
                    </>
                  ) : (
                    <Text style={styles.submitText}>Send OTP</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <Pressable
                onPress={handleBackToLogin}
                hitSlop={10}
                disabled={isPending}
                style={styles.backToLoginBtn}
              >
                <Ionicons
                  name="arrow-back"
                  size={16}
                  color={colors.textSecondary}
                />
                <Text style={styles.backToLoginText}>back to login</Text>
              </Pressable>

              {isPending ? (
                <AppLoader
                  inline
                  title="Sending OTP"
                  subtitle="Please wait while we verify your email…"
                />
              ) : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 26,
      paddingTop: 10,
      paddingBottom: 32,
    },
    topHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 6,
      paddingBottom: 12,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    brandTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.textPrimary,
      letterSpacing: 0.2,
    },
    headerSpacer: {
      width: 40,
      height: 40,
    },
    mainContent: {
      flex: 1,
      justifyContent: "center",
      paddingBottom: 64,
    },
    iconBadge: {
      width: 60,
      height: 60,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginBottom: 24,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.14,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    title: {
      fontSize: 25,
      fontWeight: "800",
      color: colors.textPrimary,
      textAlign: "center",
      lineHeight: 33,
      letterSpacing: -0.3,
      marginBottom: 28,
    },
    fieldGroup: {
      width: "100%",
    },
    inputBox: {
      flexDirection: "row",
      alignItems: "center",
      height: 56,
      borderRadius: 999,
      paddingHorizontal: 18,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
    },
    inputBoxFocused: {
      borderColor: colors.accentBorder,
    },
    inputBoxError: {
      borderColor: colors.danger,
    },
    leftIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      paddingVertical: 0,
    },
    fieldError: {
      color: colors.danger,
      fontSize: 12,
      marginTop: 6,
      marginLeft: 16,
      fontWeight: "600",
    },
    serverErrorBox: {
      marginTop: 12,
      padding: 12,
      borderRadius: 14,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    serverErrorText: {
      color: colors.danger,
      fontWeight: "700",
      textAlign: "center",
      lineHeight: 20,
    },
    submitOuter: {
      marginTop: 18,
      borderRadius: 999,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
        },
        android: { elevation: 5 },
      }),
    },
    submitGradient: {
      height: 56,
      borderRadius: 999,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 24,
    },
    submitText: {
      color: colors.buttonText,
      fontSize: 16.5,
      fontWeight: "700",
      letterSpacing: 0.3,
    },
    buttonDisabled: {
      opacity: 0.65,
    },
    backToLoginBtn: {
      marginTop: 24,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      alignSelf: "center",
    },
    backToLoginText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "600",
    },
  });
