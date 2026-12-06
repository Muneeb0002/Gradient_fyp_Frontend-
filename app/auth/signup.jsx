import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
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
import { setPendingSignup } from "../../lib/pendingSignup";
import { useGoogleSignInFlow } from "../../src/hooks/useGoogleSignInFlow.js";
import { useScrollFieldIntoView } from "../../src/hooks/useScrollFieldIntoView.js";
import { useSignup } from "../../src/hooks/useSignup.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const TERMS_SECTIONS = [
  {
    heading: "1. Acceptance of Terms",
    body: "By creating a Gradiant account, you agree to follow these Terms & Conditions while using our AI-powered Cambridge O-Level study tools and services.",
  },
  {
    heading: "2. Educational & Study Purpose",
    body: "Gradiant provides step-by-step practice explanations, past-paper guidance, and revision support for O-Level subjects. AI responses are designed as study aids and should be reviewed alongside official syllabus guidelines.",
  },
  {
    heading: "3. Academic Integrity",
    body: "You agree to use Gradiant responsibly for learning, exam preparation, and self-assessment rather than submitting AI-generated solutions as unverified exam or coursework submissions.",
  },
  {
    heading: "4. Account Security",
    body: "You are responsible for maintaining the confidentiality of your login credentials and ensuring the email address linked to your account remains accurate for OTP verification and notifications.",
  },
  {
    heading: "5. Privacy & Data Usage",
    body: "Your profile information, study history, and uploaded questions are used strictly to deliver personalized study support and maintain your account experience securely.",
  },
];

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
    terms: "",
  });

  const [serverError, setServerError] = useState("");
  const [passwordHidden, setPasswordHidden] = useState(true);
  const [focusedField, setFocusedField] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const { scrollRef, fieldWrapRef, onScroll, scrollFieldIntoView } =
    useScrollFieldIntoView();
  const isBusy = isPending || isGooglePending;

  const handleToggleTerms = () => {
    setAgreedToTerms((prev) => {
      const next = !prev;
      if (next) {
        setErrors((e) => ({ ...e, terms: "" }));
      }
      return next;
    });
  };

  const handleAgreeFromModal = () => {
    setAgreedToTerms(true);
    setErrors((e) => ({ ...e, terms: "" }));
    setTermsModalVisible(false);
  };

  const handleSignup = () => {
    if (isPending || isGooglePending) return;
    const { firstName, lastName, email, password } = formData;
    setServerError("");

    const nextErrors = {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      terms: "",
    };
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

    if (!agreedToTerms) {
      nextErrors.terms = "Please agree to the Terms & Conditions.";
    }

    if (
      nextErrors.firstName ||
      nextErrors.lastName ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.terms
    ) {
      setErrors(nextErrors);
      return;
    }

    setErrors({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      terms: "",
    });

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

      <Modal
        transparent
        visible={termsModalVisible}
        animationType="fade"
        onRequestClose={() => setTermsModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalDismiss}
            onPress={() => setTermsModalVisible(false)}
          />
          <View style={styles.modalCenter} pointerEvents="box-none">
            <View style={styles.modalCard}>
              <View style={styles.modalAccentBar} />

              <View style={styles.modalHeader}>
                <View style={styles.modalTitleWrap}>
                  <Text style={styles.modalTitle}>Terms &amp; Conditions</Text>
                  <Text style={styles.modalSubtitle}>
                    Gradiant O-Level Study Platform
                  </Text>
                </View>

                <Pressable
                  onPress={() => setTermsModalVisible(false)}
                  hitSlop={10}
                  style={styles.modalCloseBtn}
                  accessibilityLabel="Close Terms and Conditions"
                >
                  <Ionicons name="close" size={20} color={colors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalScrollContent}
                showsVerticalScrollIndicator
              >
                {TERMS_SECTIONS.map((section) => (
                  <View key={section.heading} style={styles.termSection}>
                    <Text style={styles.termHeading}>{section.heading}</Text>
                    <Text style={styles.termBody}>{section.body}</Text>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleAgreeFromModal}
                style={styles.modalAgreeOuter}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.modalAgreeGradient}
                >
                  <Text style={styles.modalAgreeText}>Agree &amp; Continue</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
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

              <Text style={styles.title}>Create Account</Text>

              <Text style={styles.subtitle}>
                Start your journey to better grades
              </Text>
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
                    focusedField === "firstName" && styles.inputBoxFocused,
                    errors.firstName && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={
                      focusedField === "firstName"
                        ? colors.accent
                        : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="First Name"
                    placeholderTextColor={colors.textMuted}
                    value={formData.firstName}
                    onChangeText={(text) => {
                      setFormData({ ...formData, firstName: text });
                      setErrors((e) => ({ ...e, firstName: "" }));
                    }}
                    onFocus={() => setFocusedField("firstName")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "firstName" ? null : f))
                    }
                    editable={!isBusy}
                    style={styles.input}
                  />
                </View>
                {errors.firstName ? (
                  <Text style={styles.fieldError}>{errors.firstName}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "lastName" && styles.inputBoxFocused,
                    errors.lastName && styles.inputBoxError,
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={
                      focusedField === "lastName"
                        ? colors.accent
                        : colors.textMuted
                    }
                    style={styles.leftIcon}
                  />
                  <TextInput
                    placeholder="Last Name"
                    placeholderTextColor={colors.textMuted}
                    value={formData.lastName}
                    onChangeText={(text) => {
                      setFormData({ ...formData, lastName: text });
                      setErrors((e) => ({ ...e, lastName: "" }));
                    }}
                    onFocus={() => setFocusedField("lastName")}
                    onBlur={() =>
                      setFocusedField((f) => (f === "lastName" ? null : f))
                    }
                    editable={!isBusy}
                    style={styles.input}
                  />
                </View>
                {errors.lastName ? (
                  <Text style={styles.fieldError}>{errors.lastName}</Text>
                ) : null}
              </View>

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
                    keyboardType="email-address"
                    autoCapitalize="none"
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
                      focusedField === "password"
                        ? colors.accent
                        : colors.textMuted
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

              <View style={styles.termsBlock}>
                <View style={styles.termsRow}>
                  <Pressable
                    onPress={handleToggleTerms}
                    hitSlop={8}
                    disabled={isBusy}
                    style={styles.checkboxRow}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: agreedToTerms }}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        agreedToTerms && styles.checkboxChecked,
                        !agreedToTerms && errors.terms && styles.checkboxError,
                      ]}
                    >
                      {agreedToTerms ? (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={colors.buttonText}
                        />
                      ) : null}
                    </View>
                    <Text style={styles.termsText}>I agree to the </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setTermsModalVisible(true)}
                    hitSlop={8}
                    disabled={isBusy}
                  >
                    <Text style={styles.termsLink}>Terms &amp; Conditions</Text>
                  </Pressable>
                </View>
                {errors.terms ? (
                  <Text style={styles.fieldError}>{errors.terms}</Text>
                ) : null}
              </View>

              {serverError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{serverError}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleSignup}
                disabled={isBusy}
                style={[styles.primaryOuter, isBusy && styles.buttonDisabled]}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryGradient}
                >
                  {isPending ? (
                    <ActivityIndicator color={colors.buttonText} />
                  ) : (
                    <Text style={styles.primaryText}>Create Account</Text>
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
                onPress={() => {
                  setServerError("");
                  void startGoogleSignIn({
                    onError: (msg) => setServerError(msg),
                  });
                }}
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
                onPress={() => router.push("/auth/login")}
                hitSlop={10}
                style={styles.loginLinkWrap}
                disabled={isBusy}
              >
                <Text style={styles.footerText}>
                  Already have an account?{" "}
                  <Text style={styles.footerLink}>Login</Text>
                </Text>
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
      marginBottom: 8,
    },
    header: {
      marginBottom: 22,
    },
    logo: {
      width: 160,
      height: 112,
      alignSelf: "center",
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.textPrimary,
      letterSpacing: -0.3,
      marginTop: 8,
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
      marginBottom: 13,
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
    termsBlock: {
      marginTop: 4,
      marginBottom: 18,
    },
    termsRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
    },
    checkboxRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.cardBorder,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },
    checkboxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkboxError: {
      borderColor: colors.danger,
    },
    termsText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "500",
    },
    termsLink: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: "700",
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
      textAlign: "center",
    },
    primaryOuter: {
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
    primaryGradient: {
      height: 56,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    primaryText: {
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
      marginVertical: 20,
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
    loginLinkWrap: {
      marginTop: 24,
      alignItems: "center",
    },
    footerText: {
      color: colors.textSecondary,
      fontSize: 14.5,
    },
    footerLink: {
      color: colors.accent,
      fontWeight: "700",
    },
    modalRoot: {
      flex: 1,
      backgroundColor: colors.backdrop,
    },
    modalDismiss: {
      ...StyleSheet.absoluteFillObject,
    },
    modalCenter: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    modalCard: {
      maxHeight: "78%",
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 20,
      paddingBottom: 20,
      overflow: "hidden",
    },
    modalAccentBar: {
      height: 3,
      backgroundColor: colors.accent,
      marginHorizontal: -20,
      marginBottom: 16,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    modalTitleWrap: {
      flex: 1,
      paddingRight: 12,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
    },
    modalSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 3,
      fontWeight: "600",
    },
    modalCloseBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    modalScroll: {
      flexGrow: 0,
      marginBottom: 18,
    },
    modalScrollContent: {
      paddingVertical: 4,
    },
    termSection: {
      marginBottom: 14,
    },
    termHeading: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
      marginBottom: 4,
    },
    termBody: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    modalAgreeOuter: {
      borderRadius: 999,
      overflow: "hidden",
    },
    modalAgreeGradient: {
      height: 50,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 20,
    },
    modalAgreeText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "700",
    },
  });
