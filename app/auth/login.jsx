import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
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
import Svg, { Path } from "react-native-svg";
import AppDecor from "../../components/shared/AppDecor";
import ThemedMessageModal from "../../components/shared/ThemedMessageModal";
import { getApiErrorMessage } from "../../lib/apiErrors";
import {
  navigateAfterLogin,
  persistPortalLogin,
} from "../../lib/completePortalLogin";
import { matchPortalLogin } from "../../lib/portalAuth";
import { useGoogleSignInFlow } from "../../src/hooks/useGoogleSignInFlow.js";
import { useLogin } from "../../src/hooks/useLogin.js";
import { useScrollFieldIntoView } from "../../src/hooks/useScrollFieldIntoView.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function GoogleLogoIcon({ size = 20 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <Path
        fill="#FBBC05"
        d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11Z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </Svg>
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const { mutate, isPending } = useLogin();
  const { isGooglePending, startGoogleSignIn } = useGoogleSignInFlow();
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [serverError, setServerError] = useState("");
  const [errorModal, setErrorModal] = useState(null);
  const [passwordHidden, setPasswordHidden] = useState(true);
  const [focusedField, setFocusedField] = useState(null);
  const { scrollRef, fieldWrapRef, onScroll, scrollFieldIntoView } =
    useScrollFieldIntoView();
  const isBusy = isPending || isGooglePending;

  const handleGoogleLogin = () => {
    setServerError("");
    setErrorModal(null);
    void startGoogleSignIn({
      onError: (errorMsg) => {
        setServerError(errorMsg);
        setErrorModal({
          title: "Google sign-in failed",
          message: errorMsg,
        });
      },
    });
  };

  const handleLogin = () => {
    if (isPending || isGooglePending) return;
    const { email, password } = formData;

    setServerError("");
    setErrorModal(null);

    const nextErrors = { email: "", password: "" };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const specialCharRegex = /[ #@$!%*?&]/;

    if (!email) nextErrors.email = "Email is required.";
    else if (!emailRegex.test(email)) nextErrors.email = "Enter a valid email address.";

    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 6) nextErrors.password = "Minimum 6 characters required.";
    else if (!specialCharRegex.test(password))
      nextErrors.password = "Add a special character (@$!%*?&).";

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ email: "", password: "" });

    const trimmedEmail = formData.email.trim();
    const trimmedPassword = formData.password;

    const localSession = matchPortalLogin(trimmedEmail, trimmedPassword);
    if (localSession) {
      persistPortalLogin(localSession, trimmedEmail).then((role) => {
        const name =
          localSession.user?.firstName ||
          localSession.user?.displayName?.split?.(" ")?.[0] ||
          "User";
        navigateAfterLogin(router, role, name);
      });
      return;
    }

    mutate(
      {
        email: trimmedEmail,
        password: trimmedPassword,
      },
      {
        onSuccess: async (data) => {
          const role = await persistPortalLogin(data, trimmedEmail);
          const firstNameToShow =
            data?.user?.firstName ||
            data?.user?.displayName?.split?.(" ")?.[0] ||
            "User";
          navigateAfterLogin(router, role, firstNameToShow);
        },
        onError: (err) => {
          const errorMsg = getApiErrorMessage(err, "Login failed. Please try again.");
          setServerError(errorMsg);
          setErrorModal({
            title: "Login failed",
            message: errorMsg,
          });
        },
      }
    );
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
      <ThemedMessageModal
        visible={!!errorModal}
        title={errorModal?.title ?? "Login failed"}
        message={errorModal?.message ?? ""}
        onClose={() => setErrorModal(null)}
        confirmLabel="OK"
      />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
        >
          <ScrollView
            ref={scrollRef}
            onScroll={onScroll}
            scrollEventThrottle={16}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={styles.backBtn}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.header}>
              <Image
                source={require("../../assets/images/newGrandiantLogo.png")}
                style={styles.logo}
                resizeMode="contain"
              />

              <Text style={styles.title}>Welcome Back</Text>

              <Text style={styles.subtitle}>Login to your account</Text>
            </View>

            {authMessage ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{authMessage}</Text>
              </View>
            ) : null}

            <View style={styles.formSection}>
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
                    placeholder="Email Address"
                    placeholderTextColor={colors.textMuted}
                    value={formData.email}
                    onChangeText={(text) => {
                      setFormData({ ...formData, email: text });
                      setErrors((e) => ({ ...e, email: "" }));
                    }}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "email" ? null : f))
                    }
                    autoCapitalize="none"
                    keyboardType="email-address"
                    editable={!isBusy}
                    style={styles.input}
                  />
                </View>
                {errors.email ? (
                  <Text style={styles.fieldError}>{errors.email}</Text>
                ) : null}
              </View>

              <View ref={fieldWrapRef} collapsable={false} style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "password" && styles.inputBoxFocused,
                    errors.password && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={
                      focusedField === "password" ? colors.accent : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={passwordHidden}
                    value={formData.password}
                    onChangeText={(text) => {
                      setFormData({ ...formData, password: text });
                      setErrors((e) => ({ ...e, password: "" }));
                    }}
                    onFocus={() => {
                      setFocusedField("password");
                      scrollFieldIntoView();
                    }}
                    onBlur={() =>
                      setFocusedField((f) => (f === "password" ? null : f))
                    }
                    editable={!isBusy}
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
                      size={21}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
                {errors.password ? (
                  <Text style={styles.fieldError}>{errors.password}</Text>
                ) : null}
              </View>

              <Pressable
                style={styles.forgotWrap}
                hitSlop={8}
                onPress={() => router.push("/auth/forgot-password")}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>

              {serverError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{serverError}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleLogin}
                disabled={isBusy}
                style={[styles.loginOuter, isBusy && styles.buttonDisabled]}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.loginGradient}
                >
                  {isPending ? (
                    <ActivityIndicator color={colors.buttonText} />
                  ) : (
                    <Text style={styles.loginText}>Login</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleGoogleLogin}
                disabled={isBusy}
                style={[styles.googleBtn, isBusy && styles.buttonDisabled]}
              >
                {isGooglePending ? (
                  <ActivityIndicator color={colors.accent} size="small" />
                ) : (
                  <>
                    <GoogleLogoIcon size={20} />
                    <Text style={styles.googleBtnText}>Continue with Google</Text>
                  </>
                )}
              </TouchableOpacity>

              <Pressable
                onPress={() => router.push("/auth/signup")}
                hitSlop={10}
                disabled={isBusy}
                style={styles.footerRow}
              >
                <Text style={styles.footerCreate}>Create </Text>
                <Text style={styles.footerAccount}>Account</Text>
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
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 26,
      paddingTop: 14,
      paddingBottom: 160,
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
      marginBottom: 12,
    },
    header: {
      marginBottom: 24,
    },
    logo: {
      width: 164,
      height: 116,
      alignSelf: "center",
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.textPrimary,
      letterSpacing: -0.3,
      marginTop: 10,
    },
    subtitle: {
      fontSize: 15.5,
      color: colors.textSecondary,
      marginTop: 6,
    },
    banner: {
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      padding: 16,
      borderRadius: 20,
      marginBottom: 18,
    },
    bannerText: {
      color: colors.accent,
      fontWeight: "800",
    },
    formSection: {
      width: "100%",
    },
    fieldGroup: {
      marginBottom: 14,
    },
    inputBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
      borderRadius: 16,
      paddingHorizontal: 16,
      height: 54,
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
      marginLeft: 4,
      fontWeight: "600",
    },
    forgotWrap: {
      alignSelf: "flex-end",
      marginTop: 2,
      marginBottom: 22,
    },
    forgotText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "600",
    },
    errorBox: {
      marginBottom: 14,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    errorText: {
      color: colors.danger,
      fontWeight: "700",
      lineHeight: 20,
    },
    loginOuter: {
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
    loginGradient: {
      height: 56,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    loginText: {
      color: colors.buttonText,
      fontSize: 17,
      fontWeight: "700",
      letterSpacing: 0.3,
    },
    buttonDisabled: {
      opacity: 0.65,
    },
    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginVertical: 24,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.cardBorder,
    },
    dividerText: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: "500",
      marginHorizontal: 14,
    },
    googleBtn: {
      height: 54,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    googleBtnText: {
      color: colors.textPrimary,
      fontSize: 15.5,
      fontWeight: "700",
    },
    footerRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 28,
    },
    footerCreate: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
    },
    footerAccount: {
      color: colors.accent,
      fontSize: 15,
      fontWeight: "700",
    },
  });
