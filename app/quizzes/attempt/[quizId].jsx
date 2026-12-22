import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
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
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const question = quiz?.questions[currentIndex];
  const unansweredCount = quiz
    ? quiz.questions.filter((item) => !answers[item._id]).length
    : 0;
  const submitConfirmMessage = unansweredCount
    ? `You have ${unansweredCount} unanswered question${unansweredCount === 1 ? "" : "s"}. Submit anyway?`
    : "Are you ready to submit your answers?";

  const saveAttemptAndOpenResult = async () => {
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
  };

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
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.emptyText}>Loading quiz...</Text>
            </View>
          ) : isError ? (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={36}
                color={colors.danger}
              />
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
              <MaterialCommunityIcons
                name="file-question-outline"
                size={36}
                color={colors.textMuted}
              />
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
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>
                  Question {currentIndex + 1} of {quiz.questions.length}
                </Text>
                <Text style={styles.progressText}>
                  {Object.keys(answers).length} answered
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${((currentIndex + 1) / quiz.questions.length) * 100}%` },
                  ]}
                />
              </View>

              <View style={styles.questionCard}>
                <Text style={styles.questionNumber}>QUESTION {currentIndex + 1}</Text>
                <Text style={styles.questionPrompt}>{question.prompt}</Text>
                <Text style={styles.chooseHint}>Choose one answer</Text>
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
                        style={[styles.optionButton, isSelected && styles.optionButtonSelected]}
                      >
                        <View style={[styles.optionKey, isSelected && styles.optionKeySelected]}>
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
                          style={[styles.optionText, isSelected && styles.optionTextSelected]}
                        >
                          {option.text}
                        </Text>
                        {isSelected ? (
                          <MaterialCommunityIcons
                            name="check-circle"
                            size={21}
                            color={colors.accent}
                          />
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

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
                    color={currentIndex === 0 ? colors.textMuted : colors.textPrimary}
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
                    style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
                  >
                    <Text style={styles.primaryButtonText}>Next</Text>
                    <MaterialCommunityIcons name="arrow-right" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={isSubmitting}
                    onPress={submitAttempt}
                    style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
                  >
                    {isSubmitting ? (
                      <>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                        <Text style={styles.primaryButtonText}>Submitting...</Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.primaryButtonText}>Submit quiz</Text>
                        <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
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
                  style={styles.submitLink}
                >
                  <Text style={styles.submitLinkText}>
                    {isSubmitting ? "Submitting..." : "Submit quiz"}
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
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    progressHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 6,
    },
    progressText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    progressTrack: {
      height: 7,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 9,
      marginBottom: 18,
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: colors.accent,
    },
    questionCard: {
      padding: 18,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    questionNumber: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 19,
      lineHeight: 27,
      fontWeight: "800",
      marginTop: 11,
    },
    chooseHint: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 8,
    },
    optionsList: {
      gap: 10,
      marginTop: 19,
    },
    optionButton: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 12,
      borderRadius: 13,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    optionButtonSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    optionKey: {
      width: 30,
      height: 30,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      backgroundColor: colors.surface,
    },
    optionKeySelected: {
      backgroundColor: colors.accent,
    },
    optionKeyText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "900",
    },
    optionKeyTextSelected: {
      color: "#FFFFFF",
    },
    optionText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "600",
    },
    optionTextSelected: {
      color: colors.textPrimary,
    },
    navigationRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginTop: 18,
    },
    secondaryButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: 15,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    disabledButton: {
      opacity: 0.65,
    },
    disabledButtonText: {
      color: colors.textMuted,
    },
    primaryButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      flex: 1,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    retryButton: {
      minHeight: 46,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 20,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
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
    submitLink: {
      alignSelf: "center",
      padding: 12,
      marginTop: 4,
    },
    submitLinkText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
    },
    emptyCard: {
      alignItems: "center",
      padding: 24,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 12,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 8,
    },
  });
