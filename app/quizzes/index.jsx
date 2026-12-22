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
import { useGenerateAiQuiz } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { toast } from "../../src/store/useToastStore";

const SUBJECT_PRESETS = [
  { value: "history", label: "History" },
  { value: "geography", label: "Geography" },
  { value: "economics", label: "Economics" },
  { value: "math", label: "Math" },
  { value: "physics", label: "Physics" },
  { value: "islamiat", label: "Islamiat" },
];

const QUESTION_COUNT_PRESETS = [3, 5, 10, 15, 20];

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export default function QuizzesScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");

  const { mutate, isPending } = useGenerateAiQuiz();

  const normalizedSubject = subject.trim().toLowerCase();
  const canSubmit = Boolean(subject.trim() || topic.trim()) && !isPending;

  const handleToggleSubjectChip = (value) => {
    setSubject((prev) => (prev.trim().toLowerCase() === value ? "" : value));
  };

  const handleSubjectChange = (text) => {
    setSubject(text);
  };

  const handleTopicChange = (text) => {
    setTopic(text);
  };

  const adjustQuestionCount = (delta) => {
    setQuestionCount((prev) => Math.min(20, Math.max(1, prev + delta)));
  };

  const handleSubmit = () => {
    const cleanSubject = subject.trim();
    const cleanTopic = topic.trim();

    if (!cleanSubject && !cleanTopic) {
      toast.error("Please enter a subject or a topic.");
      return;
    }

    mutate(
      {
        subject: cleanSubject,
        topic: cleanTopic,
        questionCount,
        difficulty,
      },
      {
        onSuccess: (res) => {
          toast.success("AI quiz generated!");
          const createdId = res?.data?._id;
          if (createdId) {
            router.push(`/quizzes/${createdId}`);
          }
        },
        onError: (err) => {
          const message =
            err?.code === "ECONNABORTED"
              ? "Quiz generation timed out. Try fewer questions or try again."
              : getApiErrorMessage(
                  err,
                  "Could not generate AI quiz. Please try again."
                );
          toast.error(message, { title: "Generation failed" });
        },
      }
    );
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
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            <ScreenHeader
              onBack={() => router.back()}
              title="AI Quiz Center"
              subtitle="Generate a private AI quiz and test what you know."
              icon="creation"
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/quizzes/attempts")}
              style={styles.attemptsButton}
            >
              <MaterialCommunityIcons
                name="history"
                size={19}
                color={colors.accent}
              />
              <Text style={styles.attemptsButtonText}>My attempts</Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={21}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            <View style={styles.card}>
              <Text style={styles.label}>Subject</Text>
              <View style={styles.chipWrap}>
                {SUBJECT_PRESETS.map((item) => {
                  const selected = normalizedSubject === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.8}
                      disabled={isPending}
                      onPress={() => handleToggleSubjectChip(item.value)}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TextInput
                value={subject}
                onChangeText={handleSubjectChange}
                editable={!isPending}
                placeholder="Or type any subject (e.g. Biology)"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                returnKeyType="next"
              />

              <Text style={[styles.label, styles.sectionSpacing]}>Topic</Text>
              <TextInput
                value={topic}
                onChangeText={handleTopicChange}
                editable={!isPending}
                placeholder="e.g. Pakistan Movement, Supply & Demand"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                returnKeyType="done"
              />
              <Text style={styles.helperText}>
                Provide a subject, a topic, or both.
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.countHeader}>
                <Text style={styles.label}>Number of questions</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={isPending || questionCount <= 1}
                    onPress={() => adjustQuestionCount(-1)}
                    style={[
                      styles.stepperButton,
                      (isPending || questionCount <= 1) &&
                        styles.stepperButtonDisabled,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="minus"
                      size={18}
                      color={
                        isPending || questionCount <= 1
                          ? colors.textMuted
                          : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{questionCount}</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={isPending || questionCount >= 20}
                    onPress={() => adjustQuestionCount(1)}
                    style={[
                      styles.stepperButton,
                      (isPending || questionCount >= 20) &&
                        styles.stepperButtonDisabled,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={18}
                      color={
                        isPending || questionCount >= 20
                          ? colors.textMuted
                          : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.chipWrap}>
                {QUESTION_COUNT_PRESETS.map((count) => {
                  const selected = questionCount === count;
                  return (
                    <TouchableOpacity
                      key={count}
                      activeOpacity={0.8}
                      disabled={isPending}
                      onPress={() => setQuestionCount(count)}
                      style={[
                        styles.chip,
                        styles.countChip,
                        selected && styles.chipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {count}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.label, styles.sectionSpacing]}>
                Difficulty
              </Text>
              <View style={styles.difficultyRow}>
                {DIFFICULTY_OPTIONS.map((option) => {
                  const selected = difficulty === option.value;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      activeOpacity={0.8}
                      disabled={isPending}
                      onPress={() => setDifficulty(option.value)}
                      style={[
                        styles.difficultyChip,
                        selected && styles.chipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.infoNotice}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={18}
                color={colors.accent}
              />
              <Text style={styles.infoNoticeText}>
                Generated quizzes are saved privately to your account, and
                correct answers stay hidden until you submit your attempt.
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={!canSubmit}
              onPress={handleSubmit}
              style={[
                styles.primaryButton,
                !canSubmit && styles.primaryButtonDisabled,
              ]}
            >
              {isPending ? (
                <>
                  <ActivityIndicator size="small" color={colors.buttonText} />
                  <Text style={styles.primaryButtonText}>
                    Generating quiz...
                  </Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="creation"
                    size={20}
                    color={colors.buttonText}
                  />
                  <Text style={styles.primaryButtonText}>Generate quiz</Text>
                </>
              )}
            </TouchableOpacity>

            {isPending ? (
              <Text style={styles.loadingHint}>
                AI generation may take up to a minute.
              </Text>
            ) : null}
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
    attemptsButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 14,
      marginBottom: 14,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    attemptsButtonText: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    card: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
      marginBottom: 10,
    },
    sectionSpacing: {
      marginTop: 18,
    },
    chipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 12,
    },
    chip: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    countChip: {
      minWidth: 46,
      alignItems: "center",
    },
    chipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    chipTextSelected: {
      color: colors.accent,
    },
    input: {
      minHeight: 46,
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 13,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      color: colors.textPrimary,
      fontSize: 13,
    },
    helperText: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 8,
    },
    countHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    stepperButton: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stepperButtonDisabled: {
      opacity: 0.45,
    },
    stepperValue: {
      minWidth: 26,
      textAlign: "center",
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
    },
    difficultyRow: {
      flexDirection: "row",
      gap: 10,
    },
    difficultyChip: {
      flex: 1,
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    infoNotice: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      padding: 13,
      marginBottom: 18,
      borderRadius: 14,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    infoNoticeText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: "600",
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    primaryButtonDisabled: {
      opacity: 0.55,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
    loadingHint: {
      color: colors.textMuted,
      fontSize: 12,
      textAlign: "center",
      marginTop: 10,
    },
  });
