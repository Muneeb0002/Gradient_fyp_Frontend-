import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES } from "../../lib/issueReports";
import { useCreateIssue } from "../../src/hooks/useIssues";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function CreateIssueScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("quiz");
  const [priority, setPriority] = useState("medium");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const createIssueMutation = useCreateIssue();
  const saving = createIssueMutation.isPending;
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const submitIssue = async () => {
    if (saving) return;

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const nextErrors = {};

    if (!cleanTitle) {
      nextErrors.title = "Enter an issue title.";
    } else if (cleanTitle.length < 3) {
      nextErrors.title = "Title must be at least 3 characters.";
    } else if (cleanTitle.length > 160) {
      nextErrors.title = "Title must be 160 characters or fewer.";
    }

    if (!cleanDescription) {
      nextErrors.description = "Describe the issue.";
    } else if (cleanDescription.length < 5) {
      nextErrors.description = "Description must be at least 5 characters.";
    } else if (cleanDescription.length > 5000) {
      nextErrors.description = "Description must be 5000 characters or fewer.";
    }

    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const res = await createIssueMutation.mutateAsync({
        title: cleanTitle,
        description: cleanDescription,
        category,
        priority,
      });
      const issueId = res?.data?.issueId;
      if (issueId) {
        router.replace(`/issues/${issueId}`);
      } else {
        router.replace("/issues");
      }
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(err, "Your issue could not be submitted. Please try again.")
      );
    }
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <ScreenHeader
              onBack={() => router.back()}
              title="Report an issue"
              subtitle="Tell us what went wrong."
              icon="alert-circle-outline"
            />

            <Text style={styles.label}>Title</Text>
            <TextInput
              value={title}
              editable={!saving}
              onChangeText={(value) => {
                setTitle(value);
                if (errors.title) setErrors((previous) => ({ ...previous, title: "" }));
              }}
              placeholder="Briefly describe the issue"
              placeholderTextColor={colors.textMuted}
              maxLength={160}
              style={[styles.input, errors.title && styles.inputError]}
              returnKeyType="next"
            />
            <View style={styles.inputFooter}>
              {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : <View />}
              <Text style={styles.characterCount}>{title.length}/160</Text>
            </View>

            <Text style={styles.label}>Description</Text>
            <TextInput
              value={description}
              editable={!saving}
              onChangeText={(value) => {
                setDescription(value);
                if (errors.description) {
                  setErrors((previous) => ({ ...previous, description: "" }));
                }
              }}
              placeholder="Add details to help explain the problem"
              placeholderTextColor={colors.textMuted}
              maxLength={5000}
              multiline
              textAlignVertical="top"
              style={[
                styles.input,
                styles.descriptionInput,
                errors.description && styles.inputError,
              ]}
            />
            <View style={styles.inputFooter}>
              {errors.description ? (
                <Text style={styles.errorText}>{errors.description}</Text>
              ) : (
                <View />
              )}
              <Text style={styles.characterCount}>{description.length}/5000</Text>
            </View>

            <Text style={styles.label}>Category</Text>
            <View style={styles.choiceList}>
              {ISSUE_CATEGORIES.map((item) => {
                const selected = category === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    activeOpacity={0.8}
                    disabled={saving}
                    onPress={() => setCategory(item.value)}
                    style={[styles.choiceChip, selected && styles.choiceChipSelected]}
                  >
                    <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Priority</Text>
            <View style={styles.choiceList}>
              {ISSUE_PRIORITIES.map((item) => {
                const selected = priority === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    activeOpacity={0.8}
                    disabled={saving}
                    onPress={() => setPriority(item.value)}
                    style={[styles.choiceChip, selected && styles.choiceChipSelected]}
                  >
                    <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={saving}
              onPress={() => {
                void submitIssue();
              }}
              style={[styles.submitButton, saving && styles.submitButtonDisabled]}
            >
              {saving ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Submitting...</Text>
                </>
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Submit issue</Text>
                  <MaterialCommunityIcons name="arrow-right" size={19} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
      marginTop: 13,
      marginBottom: 8,
    },
    input: {
      minHeight: 48,
      paddingHorizontal: 13,
      paddingVertical: 11,
      borderRadius: 12,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      color: colors.textPrimary,
      fontSize: 14,
    },
    inputError: {
      borderColor: colors.danger,
    },
    descriptionInput: {
      minHeight: 128,
    },
    inputFooter: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 10,
      minHeight: 20,
      marginTop: 4,
    },
    errorText: {
      flex: 1,
      color: colors.danger,
      fontSize: 11,
    },
    characterCount: {
      color: colors.textMuted,
      fontSize: 10,
      textAlign: "right",
    },
    choiceList: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    choiceChip: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    choiceChipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    choiceText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    choiceTextSelected: {
      color: colors.accent,
    },
    submitError: {
      color: colors.danger,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 15,
    },
    submitButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 22,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    submitButtonDisabled: {
      opacity: 0.7,
    },
    submitButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "800",
    },
  });
