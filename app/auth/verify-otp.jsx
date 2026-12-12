import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { useResetPassword } from "../../src/hooks/useResetPassword";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function VerifyOtpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
  const [focusedField, setFocusedField] = useState(null);
  const [passwordHidden, setPasswordHidden] = useState(true);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/auth/login");
    }
  };

  const handleResetAction = () => {
    if (isPending) return;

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
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom", "left", "right"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
          style={{ flex: 1 }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topHeader}>
              <Pressable onPress={handleBack} hitSlop={8} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.brandTitle}>Gradiant</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.mainContent}>
              <View style={styles.iconBadge}>
                <MaterialCommunityIcons
                  name="lock-reset"
                  size={30}
                  color={colors.accent}
                />
              </View>

              <Text style={styles.title}>
                Reset Your Password{"\n"}to Continue
              </Text>

              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "email" && styles.inputBoxFocused,
                    errors.email && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={
                      focusedField === "email" ? colors.accent : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Enter your email"
                    placeholderTextColor={colors.textMuted}
                    value={formData.email}
                    onChangeText={(text) => {
                      setFormData({ ...formData, email: text });
                      setErrors((e) => ({ ...e, email: "" }));
                      if (serverError) setServerError("");
                    }}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "email" ? null : f))
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isPending}
                    style={styles.input}
                  />
                </View>
                {errors.email ? (
                  <Text style={styles.fieldError}>{errors.email}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "otp" && styles.inputBoxFocused,
                    errors.otp && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="keypad-outline"
                    size={20}
                    color={
                      focusedField === "otp" ? colors.accent : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Enter 6-digit OTP"
                    placeholderTextColor={colors.textMuted}
                    value={formData.otp}
                    onChangeText={(text) => {
                      setFormData({ ...formData, otp: text });
                      setErrors((e) => ({ ...e, otp: "" }));
                      if (serverError) setServerError("");
                    }}
                    onFocus={() => setFocusedField("otp")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "otp" ? null : f))
                    }
                    keyboardType="number-pad"
                    editable={!isPending}
                    style={styles.input}
                  />
                </View>
                {errors.otp ? (
                  <Text style={styles.fieldError}>{errors.otp}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "newPassword" && styles.inputBoxFocused,
                    errors.newPassword && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={
                      focusedField === "newPassword"
                        ? colors.accent
                        : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Enter your new password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={passwordHidden}
                    value={formData.newPassword}
                    onChangeText={(text) => {
                      setFormData({ ...formData, newPassword: text });
                      setErrors((e) => ({ ...e, newPassword: "" }));
                      if (serverError) setServerError("");
                    }}
                    onFocus={() => setFocusedField("newPassword")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "newPassword" ? null : f))
                    }
                    editable={!isPending}
                    returnKeyType="done"
                    onSubmitEditing={handleResetAction}
                    style={styles.input}
                  />
                  <Pressable
                    onPress={() => setPasswordHidden((h) => !h)}
                    hitSlop={10}
                    accessibilityLabel={
                      passwordHidden ? "Show password" : "Hide password"
                    }
                  >
                    <Ionicons
                      name={passwordHidden ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
                {errors.newPassword ? (
                  <Text style={styles.fieldError}>{errors.newPassword}</Text>
                ) : null}
              </View>

              {serverError ? (
                <View style={styles.serverErrorBox}>
                  <Text style={styles.serverErrorText}>{serverError}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleResetAction}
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
                      <Text style={styles.submitText}>Updating...</Text>
                    </>
                  ) : (
                    <Text style={styles.submitText}>Update Password</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handleBack}
                disabled={isPending}
                style={[styles.cancelBtn, isPending && styles.buttonDisabled]}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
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
      paddingTop: 12,
      paddingBottom: 32,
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
      marginBottom: 22,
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
      marginBottom: 26,
    },
    fieldGroup: {
      width: "100%",
      marginBottom: 14,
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
      marginTop: 2,
      marginBottom: 4,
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
      marginTop: 14,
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
    cancelBtn: {
      marginTop: 12,
      height: 56,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    cancelText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "600",
    },
    buttonDisabled: {
      opacity: 0.65,
    },
  });
