import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useScrollFieldIntoView } from "../../src/hooks/useScrollFieldIntoView.js";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import InputField from "../../components/auth/InputField";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import ThemedMessageModal from "../../components/shared/ThemedMessageModal";
import Colors from "../../constants/Colors";
import { getApiErrorMessage } from "../../lib/apiErrors";
import {
  navigateAfterLogin,
  persistPortalLogin,
} from "../../lib/completePortalLogin";
import { matchPortalLogin } from "../../lib/portalAuth";
import { useGoogleSignInFlow } from "../../src/hooks/useGoogleSignInFlow.js";
import { useLogin } from "../../src/hooks/useLogin.js";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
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
    });
  };

  return (
    <LinearGradient
      colors={[
        Colors.backgroundStart,
        Colors.backgroundMiddle,
        Colors.backgroundEnd,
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
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingTop: 16,
              paddingBottom: 160,
            }}
          >
            <Pressable onPress={() => router.back()} style={{ marginBottom: 8 }}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </Pressable>

            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <Image
                source={require("../../assets/images/logo.png")}
                style={{ width: 160, height: 160 }}
                resizeMode="contain"
              />

              <Text
                style={{ color: Colors.accent, fontSize: 20, fontWeight: "700", textAlign: "center", marginTop: 8 }}
              >
                Welcome Back
              </Text>

              <Text
                style={{ color: Colors.textSecondary, fontSize: 16, textAlign: "center", marginTop: 4 }}
              >
                Login to continue your learning
              </Text>
            </View>

            {authMessage ? (
              <View
                style={{
                  backgroundColor: "rgba(79, 209, 197, 0.12)",
                  borderWidth: 1,
                  borderColor: "rgba(79, 209, 197, 0.35)",
                  padding: 16,
                  borderRadius: 24,
                  marginBottom: 16,
                }}
              >
                <Text style={{ color: Colors.accent, fontWeight: "800" }}>
                  {authMessage}
                </Text>
              </View>
            ) : null}

            <View
              style={{
                backgroundColor: Colors.surface,
                borderWidth: 1,
                borderColor: Colors.cardBorder,
                padding: 20,
                borderRadius: 24,
              }}
            >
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
                style={{ alignItems: "flex-end", marginBottom: 24 }}
                onPress={() => router.push("/auth/forgot-password")}
              >
                <Text style={{ color: Colors.primary }}>Forgot password?</Text>
              </Pressable>

              {serverError ? (
                <View
                  style={{
                    marginBottom: 12,
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor: Colors.dangerSoft,
                    borderWidth: 1,
                    borderColor: "rgba(251, 113, 133, 0.35)",
                  }}
                >
                  <Text style={{ color: Colors.danger, fontWeight: "700", lineHeight: 20 }}>
                    {serverError}
                  </Text>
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

              <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
                <Text style={{ color: Colors.textSecondary }}>
                  Don&apos;t have an account?{" "}
                </Text>

                <Pressable onPress={() => router.push("/auth/signup")}>
                  <Text style={{ color: Colors.primary, fontWeight: "bold" }}>Sign Up</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}