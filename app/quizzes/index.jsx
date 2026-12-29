import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
  { value: "math", label: "Maths", icon: "calculator-variant" },
  { value: "history", label: "History", icon: "book-open-page-variant" },
  { value: "geography", label: "Geography", icon: "earth" },
  { value: "economics", label: "Economics", icon: "chart-line" },
];

const QUESTION_COUNT_PRESETS = [3, 5, 10, 15, 20];

const DIFFICULTY_OPTIONS = [
  {
    value: "easy",
    label: "Easy",
    icon: "leaf-outline",
  },
  {
    value: "medium",
    label: "Medium",
    icon: "flash-outline",
  },
  {
    value: "hard",
    label: "Hard",
    icon: "flame-outline",
  },
];

function getDifficultyPalette(value, isDark) {
  if (value === "easy") {
    return isDark
      ? {
          color: "#34D399",
          bg: "rgba(52, 211, 153, 0.14)",
          border: "rgba(52, 211, 153, 0.4)",
        }
      : {
          color: "#059669",
          bg: "rgba(5, 150, 105, 0.1)",
          border: "rgba(5, 150, 105, 0.35)",
        };
  }
  if (value === "hard") {
    return isDark
      ? {
          color: "#FB7185",
          bg: "rgba(251, 113, 133, 0.14)",
          border: "rgba(251, 113, 133, 0.4)",
        }
      : {
          color: "#E11D48",
          bg: "rgba(225, 29, 72, 0.1)",
          border: "rgba(225, 29, 72, 0.35)",
        };
  }
  return isDark
    ? {
        color: "#FBBF24",
        bg: "rgba(251, 191, 36, 0.14)",
        border: "rgba(251, 191, 36, 0.4)",
      }
    : {
        color: "#D97706",
        bg: "rgba(217, 119, 6, 0.1)",
        border: "rgba(217, 119, 6, 0.35)",
      };
}

function formatDifficultyLabel(value) {
  if (!value) return "Medium";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function QuizzesScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const isDark = mode !== "light";
  const styles = useThemedStyles(makeStyles);

  const [subject, setSubject] = useState("math");
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");

  const { mutate, isPending } = useGenerateAiQuiz();

  const normalizedSubject = subject.trim().toLowerCase();
  const canSubmit = Boolean(subject.trim()) && !isPending;
  const selectedPreset = SUBJECT_PRESETS.find((item) => item.value === normalizedSubject);
  const summarySubject = selectedPreset?.label || "Maths";
  const summaryTopic = topic.trim();
  const activeDifficulty =
    DIFFICULTY_OPTIONS.find((item) => item.value === difficulty) ||
    DIFFICULTY_OPTIONS[1];
  const activeDifficultyPalette = getDifficultyPalette(difficulty, isDark);

  const handleToggleSubjectChip = (value) => {
    setSubject(value);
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

            {/* Quick Access: My Quiz Attempts Banner */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/quizzes/attempts")}
              style={styles.attemptsBannerWrap}
            >
              <LinearGradient
                colors={[colors.accentGradientStart, colors.accentGradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.attemptsBanner}
              >
                <View style={styles.attemptsIconBox}>
                  <MaterialCommunityIcons
                    name="history"
                    size={22}
                    color={colors.accent}
                  />
                </View>
                <View style={styles.attemptsCopy}>
                  <Text style={styles.attemptsTitle}>My Quiz Attempts</Text>
                  <Text style={styles.attemptsSubtitle} numberOfLines={2}>
                    Review past scores, grades & detailed solutions
                  </Text>
                </View>
                <View style={styles.attemptsChevronPill}>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={colors.accent}
                  />
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Step 1: Subject & Topic */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderIcon}>
                  <MaterialCommunityIcons
                    name="book-open-page-variant-outline"
                    size={20}
                    color={colors.accent}
                  />
                </View>
                <View style={styles.cardHeaderCopy}>
                  <Text style={styles.cardTitle}>Subject & Topic</Text>
                  <Text style={styles.cardSubtitle}>
                    Pick a preset or enter any custom subject
                  </Text>
                </View>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>STEP 1</Text>
                </View>
              </View>

              <View style={styles.chipWrap}>
                {SUBJECT_PRESETS.map((item) => {
                  const selected = normalizedSubject === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.8}
                      disabled={isPending}
                      onPress={() => handleToggleSubjectChip(item.value)}
                      style={[
                        styles.subjectChip,
                        selected && styles.chipSelected,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={15}
                        color={selected ? colors.accent : colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {selected ? (
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={14}
                          color={colors.accent}
                        />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.inputLabel, styles.fieldSpacing]}>
                Specific topic
              </Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="tag-outline"
                  size={18}
                  color={colors.textMuted}
                  style={styles.inputLeadingIcon}
                />
                <TextInput
                  value={topic}
                  onChangeText={handleTopicChange}
                  editable={!isPending}
                  placeholder="e.g. Pakistan Movement, Supply & Demand"
                  placeholderTextColor={colors.textMuted}
                  style={styles.inputField}
                  returnKeyType="done"
                />
                {topic.length > 0 && !isPending ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setTopic("")}
                    hitSlop={8}
                    style={styles.clearBtn}
                  >
                    <MaterialCommunityIcons
                      name="close-circle"
                      size={18}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={styles.helperRow}>
                <MaterialCommunityIcons
                  name="lightbulb-on-outline"
                  size={15}
                  color={colors.accent}
                />
                <Text style={styles.helperText}>
                  Provide a subject, a specific topic, or both for targeted MCQs.
                </Text>
              </View>
            </View>

            {/* Step 2: Quiz Parameters */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderIcon}>
                  <MaterialCommunityIcons
                    name="tune-variant"
                    size={20}
                    color={colors.accent}
                  />
                </View>
                <View style={styles.cardHeaderCopy}>
                  <Text style={styles.cardTitle}>Quiz Parameters</Text>
                  <Text style={styles.cardSubtitle}>
                    Set length and challenge level
                  </Text>
                </View>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>STEP 2</Text>
                </View>
              </View>

              {/* Question Count Control Strip */}
              <View style={styles.countStrip}>
                <View style={styles.countLabelCol}>
                  <Text style={styles.countTitle}>Number of questions</Text>
                  <Text style={styles.countCaption}>1 to 20 MCQs</Text>
                </View>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    disabled={isPending || questionCount <= 1}
                    onPress={() => adjustQuestionCount(-1)}
                    style={[
                      styles.stepperButton,
                      (isPending || questionCount <= 1) &&
                        styles.stepperButtonDisabled,
                    ]}
                  >
                    <Ionicons
                      name="remove"
                      size={17}
                      color={
                        isPending || questionCount <= 1
                          ? colors.textMuted
                          : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                  <View style={styles.stepperValueBox}>
                    <Text style={styles.stepperValue}>{questionCount}</Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    disabled={isPending || questionCount >= 20}
                    onPress={() => adjustQuestionCount(1)}
                    style={[
                      styles.stepperButton,
                      (isPending || questionCount >= 20) &&
                        styles.stepperButtonDisabled,
                    ]}
                  >
                    <Ionicons
                      name="add"
                      size={17}
                      color={
                        isPending || questionCount >= 20
                          ? colors.textMuted
                          : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.countPresetRow}>
                {QUESTION_COUNT_PRESETS.map((count) => {
                  const selected = questionCount === count;
                  return (
                    <TouchableOpacity
                      key={count}
                      activeOpacity={0.78}
                      disabled={isPending}
                      onPress={() => setQuestionCount(count)}
                      style={[
                        styles.countChip,
                        selected && styles.countChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.countChipText,
                          selected && styles.countChipTextSelected,
                        ]}
                      >
                        {count}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Difficulty Badges */}
              <Text style={[styles.inputLabel, styles.fieldSpacing]}>
                Difficulty level
              </Text>
              <View style={styles.difficultyRow}>
                {DIFFICULTY_OPTIONS.map((option) => {
                  const selected = difficulty === option.value;
                  const palette = getDifficultyPalette(option.value, isDark);
                  return (
                    <TouchableOpacity
                      key={option.value}
                      activeOpacity={0.78}
                      disabled={isPending}
                      onPress={() => setDifficulty(option.value)}
                      style={[
                        styles.difficultyBadge,
                        selected && {
                          backgroundColor: palette.bg,
                          borderColor: palette.border,
                          borderWidth: 1.5,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.difficultyIconCircle,
                          { backgroundColor: palette.bg },
                        ]}
                      >
                        <Ionicons
                          name={option.icon}
                          size={14}
                          color={palette.color}
                        />
                      </View>
                      <Text
                        style={[
                          styles.difficultyBadgeText,
                          selected && {
                            color: palette.color,
                            fontWeight: "800",
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Live Blueprint Summary & Privacy Card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryPillsRow}>
                <View style={styles.summaryPillAccent}>
                  <MaterialCommunityIcons
                    name="book-outline"
                    size={13}
                    color={colors.accent}
                  />
                  <Text style={styles.summaryPillAccentText} numberOfLines={1}>
                    {summarySubject}
                  </Text>
                </View>
                {summaryTopic ? (
                  <View style={styles.summaryPill}>
                    <MaterialCommunityIcons
                      name="tag-outline"
                      size={13}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.summaryPillText} numberOfLines={1}>
                      {summaryTopic}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.summaryPill}>
                  <MaterialCommunityIcons
                    name="format-list-numbered"
                    size={13}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.summaryPillText}>
                    {questionCount} {questionCount === 1 ? "MCQ" : "MCQs"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.summaryPill,
                    {
                      backgroundColor: activeDifficultyPalette.bg,
                      borderColor: activeDifficultyPalette.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={activeDifficulty.icon}
                    size={13}
                    color={activeDifficultyPalette.color}
                  />
                  <Text
                    style={[
                      styles.summaryPillText,
                      { color: activeDifficultyPalette.color },
                    ]}
                  >
                    {formatDifficultyLabel(difficulty)}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryDivider} />

              <View style={styles.privacyRow}>
                <MaterialCommunityIcons
                  name="shield-lock-outline"
                  size={17}
                  color={colors.accent}
                />
                <Text style={styles.privacyText}>
                  Saved privately to your account · Correct answers stay hidden until you submit.
                </Text>
              </View>
            </View>

            {/* Primary Generate Button */}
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
                    Generating your quiz...
                  </Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="creation"
                    size={21}
                    color={colors.buttonText}
                  />
                  <Text style={styles.primaryButtonText}>Generate AI Quiz</Text>
                </>
              )}
            </TouchableOpacity>

            {isPending ? (
              <View style={styles.pendingBanner}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={15}
                  color={colors.accent}
                />
                <Text style={styles.pendingBannerText}>
                  Crafting questions with AI — this may take up to a minute.
                </Text>
              </View>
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
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 48,
    },
    attemptsBannerWrap: {
      marginTop: 8,
      marginBottom: 16,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      overflow: "hidden",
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
    attemptsBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      paddingHorizontal: 15,
      paddingVertical: 14,
    },
    attemptsIconBox: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    attemptsCopy: {
      flex: 1,
      minWidth: 0,
    },
    attemptsTitle: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "800",
    },
    attemptsSubtitle: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      marginTop: 2,
    },
    attemptsChevronPill: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    card: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
        },
        android: { elevation: 2 },
      }),
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      marginBottom: 15,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    cardHeaderIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    cardHeaderCopy: {
      flex: 1,
      minWidth: 0,
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "800",
    },
    cardSubtitle: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 2,
    },
    stepBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stepBadgeText: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 0.6,
    },
    chipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 16,
    },
    subjectChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    chipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: "700",
    },
    chipTextSelected: {
      color: colors.accent,
    },
    inputLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.3,
      marginBottom: 7,
    },
    fieldSpacing: {
      marginTop: 14,
    },
    inputWrap: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      borderRadius: 14,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
    },
    inputLeadingIcon: {
      marginRight: 9,
    },
    inputField: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 13.5,
      paddingVertical: 11,
    },
    clearBtn: {
      marginLeft: 6,
      padding: 2,
    },
    helperRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 11,
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 11,
      backgroundColor: colors.surfaceAlt,
    },
    helperText: {
      flex: 1,
      color: colors.textMuted,
      fontSize: 11.5,
      lineHeight: 16,
      fontWeight: "500",
    },
    countStrip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 12,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    countLabelCol: {
      flex: 1,
      paddingRight: 10,
    },
    countTitle: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "800",
    },
    countCaption: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 2,
    },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      padding: 4,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stepperButton: {
      width: 32,
      height: 32,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
    },
    stepperButtonDisabled: {
      opacity: 0.4,
    },
    stepperValueBox: {
      minWidth: 34,
      alignItems: "center",
      justifyContent: "center",
    },
    stepperValue: {
      textAlign: "center",
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
    },
    countPresetRow: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },
    countChip: {
      flex: 1,
      height: 42,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    countChipSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.24,
          shadowRadius: 6,
        },
        android: { elevation: 3 },
      }),
    },
    countChipText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "700",
    },
    countChipTextSelected: {
      color: colors.buttonText,
      fontWeight: "800",
    },
    difficultyRow: {
      flexDirection: "row",
      gap: 8,
      marginTop: 2,
    },
    difficultyBadge: {
      flex: 1,
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    difficultyIconCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    difficultyBadgeText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: "700",
    },
    summaryCard: {
      padding: 14,
      marginBottom: 18,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorderSoft,
    },
    summaryPillsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
    },
    summaryPillAccent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      maxWidth: "100%",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    summaryPillAccentText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
      flexShrink: 1,
    },
    summaryPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      maxWidth: "100%",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    summaryPillText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      flexShrink: 1,
    },
    summaryDivider: {
      height: 1,
      backgroundColor: colors.rowDivider,
      marginVertical: 11,
    },
    privacyRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    privacyText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 11.5,
      lineHeight: 16,
      fontWeight: "600",
    },
    primaryButton: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: 18,
      borderRadius: 16,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
    primaryButtonDisabled: {
      opacity: 0.52,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15.5,
      fontWeight: "800",
      letterSpacing: 0.2,
    },
    pendingBanner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    pendingBannerText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
      flexShrink: 1,
      textAlign: "center",
    },
  });
