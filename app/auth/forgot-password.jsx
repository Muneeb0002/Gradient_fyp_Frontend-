import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import AppLoader from "../../components/shared/AppLoader";
import { SafeAreaView } from "react-native-safe-area-context";
import InputField from "../../components/auth/InputField.jsx";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import Colors from "../../constants/Colors";
import { useForgotPassword } from "../../src/hooks/useForgotPassword.js";

export default function ForgotPasswordScreen() {
  const router = useRouter();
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
          params: { email: email }
        });
      },
      onError: (err) => {
        setServerError(err.response?.data?.message || "Something went wrong");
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
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 24, paddingVertical: 32 }}>
        {/* Back Button */}
        <Pressable onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </Pressable>

        {/* Title */}
        <View style={{ marginBottom: 32 }}>
          <Text
            style={{ color: Colors.accent, fontSize: 24, fontWeight: "700" }}
          >
            Forgot Password
          </Text>
          <Text
            style={{ color: Colors.textSecondary, fontSize: 16, marginTop: 8 }}
          >
            Enter your email to receive a password reset OTP
          </Text>
        </View>

        {/* Input */}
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

        {/* Send OTP Button */}
        <View style={{ marginTop: 24 }}>
          {serverError ? (
            <Text style={{ color: Colors.danger, fontWeight: "700", marginBottom: 12 }}>
              {serverError}
            </Text>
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