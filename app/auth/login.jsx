import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import InputField from "../../components/auth/InputField";
import PrimaryButton from "../../components/auth/PrimaryButton";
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
  const { scrollRef, fieldWrapRef, onScroll, scrollFieldIntoView } = useScrollFieldIntoView();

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
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.header}>
              <Image
                source={require("../../assets/images/logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />

              <Text style={styles.title}>Welcome Back</Text>

              <Text style={styles.subtitle}>Login to continue your learning</Text>
            </View>

            {authMessage ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{authMessage}</Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <InputField
                label="Email Address"
                placeholder="your.email@example.com"
                value={formData.email}
                onChangeText={(text) => {
                  setFormData({ ...formData, email: text });
                  setErrors((e) => ({ ...e, email: "" }));
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email}
              />

              <View ref={fieldWrapRef} collapsable={false}>
                <InputField
                  label="Password"
                  placeholder="Enter your password"
                  secureTextEntry
                  passwordToggle
                  value={formData.password}
                  onChangeText={(text) => {
                    setFormData({ ...formData, password: text });
                    setErrors((e) => ({ ...e, password: "" }));
                  }}
                  error={errors.password}
                  onFocus={scrollFieldIntoView}
                />
              </View>

              <Pressable
                style={styles.forgotWrap}
                onPress={() => router.push("/auth/forgot-password")}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>

              {serverError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{serverError}</Text>
                </View>
              ) : null}

              <PrimaryButton
                title={isPending ? "Logging in..." : "Login"}
                handlePress={handleLogin}
                disabled={isPending || isGooglePending}
                isLoading={isPending}
              />

              <GoogleSignInButton
                title="Continue with Google"
                handlePress={handleGoogleLogin}
                isLoading={isGooglePending}
                disabled={isPending}
              />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>
                  Don&apos;t have an account?{" "}
                </Text>

                <Pressable onPress={() => router.push("/auth/signup")}>
                  <Text style={styles.footerLink}>Sign Up</Text>
                </Pressable>
              </View>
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
      paddingHorizontal: 24,
      paddingTop: 16,
      paddingBottom: 160,
    },
    backBtn: { marginBottom: 8 },
    header: { alignItems: "center", marginBottom: 20 },
    logo: { width: 160, height: 160 },
    title: {
      color: colors.accent,
      fontSize: 20,
      fontWeight: "700",
      textAlign: "center",
      marginTop: 8,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 16,
      textAlign: "center",
      marginTop: 4,
    },
    banner: {
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      padding: 16,
      borderRadius: 24,
      marginBottom: 16,
    },
    bannerText: { color: colors.accent, fontWeight: "800" },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 20,
      borderRadius: 24,
    },
    forgotWrap: { alignItems: "flex-end", marginBottom: 24 },
    forgotText: { color: colors.primary },
    errorBox: {
      marginBottom: 12,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    errorText: { color: colors.danger, fontWeight: "700", lineHeight: 20 },
    footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
    footerText: { color: colors.textSecondary },
    footerLink: { color: colors.primary, fontWeight: "bold" },
  });
