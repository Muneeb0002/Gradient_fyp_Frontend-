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
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import InputField from "../../components/auth/InputField";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import { setPendingSignup } from "../../lib/pendingSignup";
import { useGoogleSignInFlow } from "../../src/hooks/useGoogleSignInFlow.js";
import { useScrollFieldIntoView } from "../../src/hooks/useScrollFieldIntoView.js";
import { useSignup } from "../../src/hooks/useSignup.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const { mutate, isPending } = useSignup();
  const { isGooglePending, startGoogleSignIn } = useGoogleSignInFlow();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [serverError, setServerError] = useState("");
  const { scrollRef, fieldWrapRef, onScroll, scrollFieldIntoView } = useScrollFieldIntoView();

  const handleSignup = () => {
    if (isPending || isGooglePending) return;
    const { firstName, lastName, email, password } = formData;
    setServerError("");

    const nextErrors = { firstName: "", lastName: "", email: "", password: "" };
    const nameRegex = /^[a-zA-Z\s]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const specialCharRegex = /[ #@$!%*?&]/;

    if (!firstName) nextErrors.firstName = "First name is required.";
    else if (!nameRegex.test(firstName)) nextErrors.firstName = "Only letters (A-Z) allowed.";
    else if (firstName.length < 2) nextErrors.firstName = "Minimum 2 characters required.";

    if (!lastName) nextErrors.lastName = "Last name is required.";
    else if (!nameRegex.test(lastName)) nextErrors.lastName = "Only letters (A-Z) allowed.";
    else if (lastName.length < 2) nextErrors.lastName = "Minimum 2 characters required.";

    if (!email) nextErrors.email = "Email is required.";
    else if (!emailRegex.test(email)) nextErrors.email = "Enter a valid email address.";

    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8) nextErrors.password = "Minimum 8 characters required.";
    else if (!specialCharRegex.test(password))
      nextErrors.password = "Add a special character (@$!%*?&).";

    if (nextErrors.firstName || nextErrors.lastName || nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ firstName: "", lastName: "", email: "", password: "" });

    mutate(formData, {
      onSuccess: () => {
        setPendingSignup({ ...formData });
        router.push({
          pathname: "/auth/signup-otp",
          params: { email: formData.email },
        });
      },
      onError: (err) => {
        const msg =
          err.response?.data?.message ||
          (err.code === "ECONNABORTED"
            ? "Connection timed out. Check your server connection."
            : err.message || "Something went wrong. Please try again.");
        setServerError(msg);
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
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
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

              <Text style={styles.title}>Create Account</Text>

              <Text style={styles.subtitle}>Start your journey to better grades</Text>
            </View>

            {authMessage ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{authMessage}</Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <InputField
                label="First Name"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChangeText={(text) => {
                  setFormData({ ...formData, firstName: text });
                  setErrors((e) => ({ ...e, firstName: "" }));
                }}
                error={errors.firstName}
                editable={!isPending}
              />

              <InputField
                label="Last Name"
                placeholder="Enter your last name"
                value={formData.lastName}
                onChangeText={(text) => {
                  setFormData({ ...formData, lastName: text });
                  setErrors((e) => ({ ...e, lastName: "" }));
                }}
                error={errors.lastName}
                editable={!isPending}
              />

              <InputField
                label="Email Address"
                placeholder="your.email@example.com"
                value={formData.email}
                onChangeText={(text) => {
                  setFormData({ ...formData, email: text });
                  setErrors((e) => ({ ...e, email: "" }));
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                editable={!isPending}
              />

              <View ref={fieldWrapRef} collapsable={false}>
                <InputField
                  label="Password"
                  placeholder="Create a strong password"
                  secureTextEntry
                  passwordToggle
                  value={formData.password}
                  onChangeText={(text) => {
                    setFormData({ ...formData, password: text });
                    setErrors((e) => ({ ...e, password: "" }));
                  }}
                  error={errors.password}
                  onFocus={scrollFieldIntoView}
                  editable={!isPending}
                />
              </View>

              {serverError ? (
                <Text style={styles.serverError}>{serverError}</Text>
              ) : null}

              <View style={{ marginTop: 16 }}>
                <PrimaryButton
                  title={isPending ? <ActivityIndicator color={colors.buttonText} /> : "Create Account"}
                  handlePress={handleSignup}
                  disabled={isPending || isGooglePending}
                />

                <GoogleSignInButton
                  title="Continue with Google"
                  handlePress={() => {
                    setServerError("");
                    void startGoogleSignIn({
                      onError: (msg) => setServerError(msg),
                    });
                  }}
                  isLoading={isGooglePending}
                  disabled={isPending}
                />
              </View>
            </View>

            <Pressable
              onPress={() => router.push("/auth/login")}
              style={styles.loginLinkWrap}
              disabled={isPending || isGooglePending}
            >
              <Text style={styles.footerText}>
                Already have an account?{" "}
                <Text style={styles.footerLink}>Login</Text>
              </Text>
            </Pressable>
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
      paddingBottom: 160,
    },
    backBtn: { marginBottom: 8, marginTop: 8 },
    header: { alignItems: "center", marginBottom: 24 },
    logo: { width: 160, height: 160 },
    title: {
      color: colors.accent,
      fontSize: 20,
      fontWeight: "700",
      textAlign: "center",
      marginTop: 12,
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
    serverError: {
      color: colors.danger,
      fontWeight: "700",
      marginVertical: 10,
      textAlign: "center",
    },
    loginLinkWrap: { marginTop: 24, alignItems: "center" },
    footerText: { color: colors.textSecondary },
    footerLink: { color: colors.accent, fontWeight: "bold" },
  });
