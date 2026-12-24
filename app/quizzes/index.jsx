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
  { value: "history", label: "History", icon: "book-open-page-variant" },
  { value: "geography", label: "Geography", icon: "earth" },
  { value: "economics", label: "Economics", icon: "chart-line" },
  { value: "math", label: "Math", icon: "calculator-variant" },
  { value: "physics", label: "Physics", icon: "atom" },
  { value: "islamiat", label: "Islamiat", icon: "star-crescent" },
];

const QUESTION_COUNT_PRESETS = [3, 5, 10, 15, 20];

const DIFFICULTY_OPTIONS = [
  {
    value: "easy",
    label: "Easy",
    hint: "Basics",
    icon: "speedometer-slow",
  },
  {
    value: "medium",
    label: "Medium",
    hint: "Standard",
    icon: "speedometer-medium",
  },
  {
    value: "hard",
    label: "Hard",
    hint: "Advanced",
    icon: "speedometer",
  },
];

function formatDifficultyLabel(value) {
  if (!value) return "Medium";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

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
  const summarySubject = subject.trim() || "Any subject";
  const summaryTopic = topic.trim();
  const activeDifficulty =
    DIFFICULTY_OPTIONS.find((item) => item.value === difficulty) ||
    DIFFICULTY_OPTIONS[1];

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

              <Text style={styles.inputLabel}>Custom subject</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="shape-outline"
                  size={18}
                  color={colors.textMuted}
                  style={styles.inputLeadingIcon}
                />
                <TextInput
                  value={subject}
                  onChangeText={handleSubjectChange}
                  editable={!isPending}
                  placeholder="Or type any subject (e.g. Biology)"
                  placeholderTextColor={colors.textMuted}
                  style={styles.inputField}
                  returnKeyType="next"
                />
                {subject.length > 0 && !isPending ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setSubject("")}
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
                  <View style={styles.stepperValueBox}>
                    <Text style={styles.stepperValue}>{questionCount}</Text>
                  </View>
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

              <View style={styles.countPresetRow}>
                {QUESTION_COUNT_PRESETS.map((count) => {
                  const selected = questionCount === count;
                  return (
                    <TouchableOpacity
                      key={count}
                      activeOpacity={0.8}
                      disabled={isPending}
                      onPress={() => setQuestionCount(count)}
                      style={[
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

              {/* Difficulty Tiles */}
              <Text style={[styles.inputLabel, styles.fieldSpacing]}>
                Difficulty level
              </Text>
              <View style={styles.difficultyRow}>
                {DIFFICULTY_OPTIONS.map((option) => {
                  const selected = difficulty === option.value;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      activeOpacity={0.82}
                      disabled={isPending}
                      onPress={() => setDifficulty(option.value)}
                      style={[
                        styles.difficultyTile,
                        selected && styles.difficultyTileSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.difficultyIconBox,
                          selected && styles.difficultyIconBoxSelected,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={option.icon}
                          size={20}
                          color={selected ? colors.accent : colors.textMuted}
                        />
                      </View>
                      <Text
                        style={[
                          styles.difficultyLabel,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text style={styles.difficultyHint}>{option.hint}</Text>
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
                <View style={styles.summaryPill}>
                  <MaterialCommunityIcons
                    name={activeDifficulty.icon}
                    size={13}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.summaryPillText}>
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
      gap: 8,
    },
    stepperButton: {
      width: 36,
      height: 36,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stepperButtonDisabled: {
      opacity: 0.45,
    },
    stepperValueBox: {
      minWidth: 34,
      alignItems: "center",
      justifyContent: "center",
    },
    stepperValue: {
      textAlign: "center",
      color: colors.accent,
      fontSize: 18,
      fontWeight: "900",
    },
    countPresetRow: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },
    countChip: {
      flex: 1,
      minHeight: 38,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 11,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    difficultyRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 2,
    },
    difficultyTile: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 13,
      paddingHorizontal: 8,
      borderRadius: 15,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    difficultyTileSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    difficultyIconBox: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 8,
    },
    difficultyIconBoxSelected: {
      backgroundColor: colors.surface,
      borderColor: colors.accentBorder,
    },
    difficultyLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    difficultyHint: {
      color: colors.textMuted,
      fontSize: 10.5,
      fontWeight: "600",
      marginTop: 2,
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
