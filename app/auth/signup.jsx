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
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import InputField from "../../components/auth/InputField";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import Colors from "../../constants/Colors";
import { setPendingSignup } from "../../lib/pendingSignup";
import { useGoogleSignInFlow } from "../../src/hooks/useGoogleSignInFlow.js";
import { useScrollFieldIntoView } from "../../src/hooks/useScrollFieldIntoView.js";
import { useSignup } from "../../src/hooks/useSignup.js";

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;

  // React Query Hook
  const { mutate, isPending } = useSignup();
  const { isGooglePending, startGoogleSignIn } = useGoogleSignInFlow();

  // Form State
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

    // --- Validation Logic ---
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

    // --- API Integration ---
    // We call mutate from useSignup. If successful, it hits the backend.
    mutate(formData, {
      onSuccess: (data) => {
        // 1. Store data locally if needed (for the OTP screen to access)
        setPendingSignup({ ...formData });
        
        // 2. Navigate to OTP screen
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
      }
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
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingBottom: 160,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Back Button */}
            <Pressable onPress={() => router.back()} style={{ marginBottom: 8, marginTop: 8 }}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </Pressable>

            {/* Header Section */}
            <View style={{ alignItems: "center", marginBottom: 24 }}>
              <Image
                source={require("../../assets/images/logo.png")}
                style={{ width: 160, height: 160 }}
                resizeMode="contain"
              />

              <Text
                style={{ color: Colors.accent, fontSize: 20, fontWeight: "700", textAlign: "center", marginTop: 12 }}
              >
                Create Account
              </Text>

              <Text
                style={{ color: Colors.textSecondary, fontSize: 16, textAlign: "center", marginTop: 4 }}
              >
                Start your journey to better grades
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

            {/* Form Card */}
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
                <Text style={{ color: Colors.danger, fontWeight: "700", marginVertical: 10, textAlign: 'center' }}>
                  {serverError}
                </Text>
              ) : null}

              <View style={{ marginTop: 16 }}>
                <PrimaryButton
                  title={isPending ? <ActivityIndicator color={Colors.white} /> : "Create Account"}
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

            {/* Login Link */}
            <Pressable 
                onPress={() => router.push("/auth/login")} 
                style={{ marginTop: 24, alignItems: "center" }}
                disabled={isPending || isGooglePending}
            >
              <Text style={{ color: Colors.textSecondary }}>
                Already have an account?{" "}
                <Text style={{ color: Colors.accent, fontWeight: "bold" }}>Login</Text>
              </Text>
            </Pressable>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}