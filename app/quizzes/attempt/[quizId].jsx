import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../../components/shared/AppDecor";
import ScreenHeader from "../../../components/shared/ScreenHeader";
import ThemedConfirmModal from "../../../components/shared/ThemedConfirmModal";
import { getApiErrorMessage } from "../../../lib/apiErrors";
import { useQuizDetails, useSubmitQuizAttempt } from "../../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";
import { toast } from "../../../src/store/useToastStore";

function getQuestionTimeLimitSeconds(quiz) {
  if (!quiz) return null;
  const difficulty = quiz.difficulty?.toLowerCase?.() || "";
  const title = quiz.title || "";
  const description = quiz.description || "";

  if (
    difficulty === "hard" ||
    /\bhard\b/i.test(title) ||
    /AI-generated hard quiz/i.test(description)
  ) {
    return 60;
  }

  if (
    difficulty === "medium" ||
    /\bmedium\b/i.test(title) ||
    /AI-generated medium quiz/i.test(description)
  ) {
    return 45;
  }

  if (
    difficulty === "easy" ||
    /\beasy\b/i.test(title) ||
    /AI-generated easy quiz/i.test(description)
  ) {
    return 30;
  }

  return null;
}

export default function QuizAttemptScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const quizId = Array.isArray(params.quizId) ? params.quizId[0] : params.quizId;
  const { data: quiz, isLoading, isError, error, refetch } = useQuizDetails(quizId);
  const submitMutation = useSubmitQuizAttempt();
  const isSubmitting = submitMutation.isPending;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitConfirmVisible, setSubmitConfirmVisible] = useState(false);
  const questionTimeLimit = getQuestionTimeLimitSeconds(quiz);
  const [secondsLeft, setSecondsLeft] = useState(questionTimeLimit ?? 0);
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const question = quiz?.questions[currentIndex];
  const hasQuestionTimer = questionTimeLimit !== null;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = quiz
    ? quiz.questions.filter((item) => !answers[item._id]).length
    : 0;
  const submitConfirmMessage = unansweredCount
    ? `You have ${unansweredCount} unanswered question${unansweredCount === 1 ? "" : "s"}. Submit anyway?`
    : "Are you ready to submit your answers?";

  const saveAttemptAndOpenResult = useCallback(async () => {
    if (isSubmitting || !quiz) return;

    try {
      const res = await submitMutation.mutateAsync({
        quizId: quiz._id,
        answers,
      });
      const attemptId = res?.data?.attemptId;
      if (!attemptId) {
        throw new Error("The quiz was submitted, but no attempt ID was returned.");
      }

      setSubmitConfirmVisible(false);
      toast.success("Quiz submitted successfully!");
      router.replace({
        pathname: "/quizzes/result",
        params: { attemptId },
      });
    } catch (err) {
      setSubmitConfirmVisible(false);
      toast.error(getApiErrorMessage(err, "Please try submitting again."), {
        title: "Could not submit quiz",
      });
    }
  }, [answers, isSubmitting, quiz, router, submitMutation]);

  const autoSubmitRef = useRef(saveAttemptAndOpenResult);
  autoSubmitRef.current = saveAttemptAndOpenResult;

  useEffect(() => {
    if (!hasQuestionTimer) return;
    setSecondsLeft(questionTimeLimit);
  }, [currentIndex, hasQuestionTimer, questionTimeLimit, quiz?._id]);

  useEffect(() => {
    if (!hasQuestionTimer || !question || isSubmitting || submitConfirmVisible) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [hasQuestionTimer, question, isSubmitting, submitConfirmVisible]);

  useEffect(() => {
    if (!hasQuestionTimer || !quiz || !question || secondsLeft > 0) return;

    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      void autoSubmitRef.current();
    }
  }, [currentIndex, hasQuestionTimer, question, quiz, secondsLeft]);

  const submitAttempt = () => {
    if (isSubmitting || !quiz) return;
    setSubmitConfirmVisible(true);
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <ThemedConfirmModal
        visible={submitConfirmVisible}
        icon="send-check-outline"
        title="Submit quiz?"
        message={submitConfirmMessage}
        cancelLabel="Keep checking"
        confirmLabel="Submit"
        loading={isSubmitting}
        onCancel={() => setSubmitConfirmVisible(false)}
        onConfirm={() => {
          void saveAttemptAndOpenResult();
        }}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <ScreenHeader
            onBack={() => router.back()}
            title={quiz ? "Quiz attempt" : "Quiz"}
            subtitle={quiz?.title || "Quiz attempt"}
            icon="pencil-outline"
          />

          {isLoading ? (
            <View style={styles.emptyCard}>
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.emptyTitle}>Loading quiz</Text>
              <Text style={styles.emptyText}>Getting your questions ready...</Text>
            </View>
          ) : isError ? (
            <View style={styles.emptyCard}>
              <View style={[styles.stateIconBox, styles.errorIconBox]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={30}
                  color={colors.danger}
                />
              </View>
              <Text style={styles.emptyTitle}>Could not load quiz</Text>
              <Text style={styles.emptyText}>
                {getApiErrorMessage(error, "This quiz could not be loaded.")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.retryButton}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace("/quizzes")}
                style={styles.secondaryLink}
              >
                <Text style={styles.secondaryLinkText}>Back to quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : !quiz || !question ? (
            <View style={styles.emptyCard}>
              <View style={styles.stateIconBox}>
                <MaterialCommunityIcons
                  name="file-question-outline"
                  size={30}
                  color={colors.textMuted}
                />
              </View>
              <Text style={styles.emptyTitle}>Quiz not found</Text>
              <Text style={styles.emptyText}>
                Go back to the quiz list and choose a quiz.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={styles.retryButton}
              >
                <Text style={styles.primaryButtonText}>Back to quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Progress & Question Navigator Card */}
              <View style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <View style={styles.progressPositionBadge}>
                    <Text style={styles.progressPositionText}>
                      Question {currentIndex + 1} of {quiz.questions.length}
                    </Text>
                  </View>
                  <View style={styles.answeredPill}>
                    <MaterialCommunityIcons
                      name="check-circle-outline"
                      size={14}
                      color={colors.accent}
                    />
                    <Text style={styles.answeredPillText}>
                      {answeredCount} / {quiz.questions.length} answered
                    </Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${((currentIndex + 1) / quiz.questions.length) * 100}%`,
                      },
                    ]}
                  />
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.navPillsRow}
                >
                  {quiz.questions.map((item, idx) => {
                    const isCurrent = idx === currentIndex;
                    const isAnswered = Boolean(answers[item._id]);
                    return (
                      <TouchableOpacity
                        key={item._id || `q-${idx}`}
                        activeOpacity={0.8}
                        disabled={isSubmitting}
                        onPress={() => setCurrentIndex(idx)}
                        style={[
                          styles.navPill,
                          isAnswered && !isCurrent && styles.navPillAnswered,
                          isCurrent && styles.navPillCurrent,
                        ]}
                      >
                        <Text
                          style={[
                            styles.navPillText,
                            isAnswered && !isCurrent && styles.navPillTextAnswered,
                            isCurrent && styles.navPillTextCurrent,
                          ]}
                        >
                          {idx + 1}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Active Question Card */}
              <View style={styles.questionCard}>
                <View style={styles.questionMetaRow}>
                  <View style={styles.questionBadge}>
                    <Text style={styles.questionNumber}>
                      QUESTION {currentIndex + 1}
                    </Text>
                  </View>
                  <View style={styles.questionMetaRight}>
                    {hasQuestionTimer ? (
                      <View
                        style={[
                          styles.timerPill,
                          secondsLeft <= 5 && styles.timerPillUrgent,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="timer-outline"
                          size={14}
                          color={secondsLeft <= 5 ? colors.danger : colors.accent}
                        />
                        <Text
                          style={[
                            styles.timerPillText,
                            secondsLeft <= 5 && styles.timerPillTextUrgent,
                          ]}
                        >
                          {secondsLeft}s
                        </Text>
                      </View>
                    ) : null}
                    {question.marks > 0 ? (
                      <View style={styles.marksPill}>
                        <Text style={styles.marksPillText}>
                          {question.marks}{" "}
                          {question.marks === 1 ? "mark" : "marks"}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                <Text style={styles.questionPrompt}>{question.prompt}</Text>
                <View style={styles.chooseHintRow}>
                  <MaterialCommunityIcons
                    name="gesture-tap"
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.chooseHint}>Select one option below</Text>
                </View>

                <View style={styles.optionsList}>
                  {question.options.map((option) => {
                    const isSelected = answers[question._id] === option.key;
                    return (
                      <TouchableOpacity
                        key={option.key}
                        activeOpacity={0.82}
                        disabled={isSubmitting}
                        onPress={() =>
                          setAnswers((previous) => ({
                            ...previous,
                            [question._id]: option.key,
                          }))
                        }
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                        ]}
                      >
                        <View
                          style={[
                            styles.optionKey,
                            isSelected && styles.optionKeySelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionKeyText,
                              isSelected && styles.optionKeyTextSelected,
                            ]}
                          >
                            {option.key}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.optionText,
                            isSelected && styles.optionTextSelected,
                          ]}
                        >
                          {option.text}
                        </Text>
                        <MaterialCommunityIcons
                          name={
                            isSelected
                              ? "check-circle"
                              : "checkbox-blank-circle-outline"
                          }
                          size={22}
                          color={isSelected ? colors.accent : colors.cardBorder}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Navigation Footer */}
              <View style={styles.navigationRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={currentIndex === 0 || isSubmitting}
                  onPress={() => setCurrentIndex((index) => index - 1)}
                  style={[
                    styles.secondaryButton,
                    (currentIndex === 0 || isSubmitting) && styles.disabledButton,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="arrow-left"
                    size={18}
                    color={
                      currentIndex === 0 ? colors.textMuted : colors.textPrimary
                    }
                  />
                  <Text
                    style={[
                      styles.secondaryButtonText,
                      currentIndex === 0 && styles.disabledButtonText,
                    ]}
                  >
                    Previous
                  </Text>
                </TouchableOpacity>

                {currentIndex < quiz.questions.length - 1 ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={isSubmitting}
                    onPress={() => setCurrentIndex((index) => index + 1)}
                    style={[
                      styles.primaryButton,
                      isSubmitting && styles.disabledButton,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Next</Text>
                    <MaterialCommunityIcons
                      name="arrow-right"
                      size={18}
                      color={colors.buttonText}
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={isSubmitting}
                    onPress={submitAttempt}
                    style={[
                      styles.primaryButton,
                      isSubmitting && styles.disabledButton,
                    ]}
                  >
                    {isSubmitting ? (
                      <>
                        <ActivityIndicator
                          size="small"
                          color={colors.buttonText}
                        />
                        <Text style={styles.primaryButtonText}>
                          Submitting...
                        </Text>
                      </>
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="send-check-outline"
                          size={18}
                          color={colors.buttonText}
                        />
                        <Text style={styles.primaryButtonText}>
                          Submit Quiz
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>

              {currentIndex < quiz.questions.length - 1 ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={isSubmitting}
                  onPress={submitAttempt}
                  style={styles.submitEarlyButton}
                >
                  <MaterialCommunityIcons
                    name="send-check-outline"
                    size={15}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.submitEarlyText}>
                    {isSubmitting
                      ? "Submitting..."
                      : "Finish & submit quiz early"}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          )}
        </ScrollView>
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
    progressCard: {
      marginTop: 8,
      marginBottom: 14,
      padding: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    progressHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    progressPositionBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    progressPositionText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "800",
    },
    answeredPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    answeredPillText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    questionMetaRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    timerPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    timerPillUrgent: {
      backgroundColor: "rgba(239, 68, 68, 0.12)",
      borderColor: "rgba(239, 68, 68, 0.35)",
    },
    timerPillText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    timerPillTextUrgent: {
      color: colors.danger,
    },
    progressTrack: {
      height: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 12,
      marginBottom: 12,
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: colors.accent,
    },
    navPillsRow: {
      flexDirection: "row",
      gap: 8,
      paddingVertical: 2,
    },
    navPill: {
      minWidth: 34,
      height: 34,
      paddingHorizontal: 8,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    navPillAnswered: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    navPillCurrent: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    navPillText: {
      color: colors.textMuted,
      fontSize: 12.5,
      fontWeight: "800",
    },
    navPillTextAnswered: {
      color: colors.accent,
    },
    navPillTextCurrent: {
      color: colors.buttonText,
    },
    questionCard: {
      padding: 18,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    questionMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    questionBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    questionNumber: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    marksPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    marksPillText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 18.5,
      lineHeight: 26,
      fontWeight: "800",
      marginTop: 13,
    },
    chooseHintRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 9,
    },
    chooseHint: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
    },
    optionsList: {
      gap: 10,
      marginTop: 16,
    },
    optionButton: {
      minHeight: 58,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 15,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    optionButtonSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    optionKey: {
      width: 34,
      height: 34,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    optionKeySelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    optionKeyText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "900",
    },
    optionKeyTextSelected: {
      color: colors.buttonText,
    },
    optionText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: "600",
    },
    optionTextSelected: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
    navigationRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginTop: 18,
    },
    secondaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: 16,
      borderRadius: 15,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "700",
    },
    disabledButton: {
      opacity: 0.55,
    },
    disabledButtonText: {
      color: colors.textMuted,
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      flex: 1,
      paddingHorizontal: 16,
      borderRadius: 15,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.22,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    retryButton: {
      minHeight: 46,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 22,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 14.5,
      fontWeight: "800",
    },
    secondaryLink: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
      paddingHorizontal: 14,
    },
    secondaryLinkText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    submitEarlyButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      alignSelf: "center",
      marginTop: 14,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    submitEarlyText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    emptyCard: {
      alignItems: "center",
      padding: 26,
      marginTop: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateIconBox: {
      width: 58,
      height: 58,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    errorIconBox: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 14,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 7,
    },
  });
