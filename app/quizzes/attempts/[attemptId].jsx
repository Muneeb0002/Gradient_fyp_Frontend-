import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../../components/shared/AppDecor";
import ScreenHeader from "../../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../../lib/apiErrors";
import { useQuizAttemptDetail } from "../../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";

function formatSubmittedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Submission date unavailable"
    : date.toLocaleString();
}

export default function QuizAttemptReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const attemptId = Array.isArray(params.attemptId) ? params.attemptId[0] : params.attemptId;
  const {
    data: attempt,
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useQuizAttemptDetail(attemptId);

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const errorMessage = !attemptId
    ? "This attempt is missing its ID."
    : isError
      ? getApiErrorMessage(error, "The attempt review could not be loaded.")
      : "This quiz attempt could not be found.";

  const subjectTopicLine = attempt
    ? [attempt.subject, attempt.topic].filter(Boolean).join(" · ")
    : "";

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={() => {
                if (attemptId) void refetch();
              }}
              tintColor={colors.accent}
            />
          }
        >
          <ScreenHeader
            onBack={() => router.back()}
            title="Attempt review"
            subtitle={attempt?.quizTitle || "Quiz attempt"}
            icon="text-box-check-outline"
          />

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading your attempt...</Text>
            </View>
          ) : !attemptId || isError || !attempt ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={38}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Review unavailable</Text>
              <Text style={styles.stateText}>{errorMessage}</Text>
              {attemptId ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    void refetch();
                  }}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <>
              <View style={styles.summaryCard}>
                <View style={styles.scoreRow}>
                  <View style={styles.titleWrap}>
                    <Text style={styles.quizTitle}>{attempt.quizTitle}</Text>
                    {subjectTopicLine ? (
                      <Text style={styles.topicText}>{subjectTopicLine}</Text>
                    ) : null}
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      attempt.passed ? styles.passedBadge : styles.retryBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        attempt.passed ? styles.passedText : styles.retryText,
                      ]}
                    >
                      {attempt.passed ? "Passed" : "Not passed"}
                    </Text>
                  </View>
                </View>
                <View style={styles.scoreDetails}>
                  <Text style={styles.scoreValue}>
                    {attempt.obtainedMarks}/{attempt.totalMarks}
                    <Text style={styles.percentageText}> · {attempt.percentage}%</Text>
                  </Text>
                  <Text style={styles.dateText}>
                    Submitted {formatSubmittedAt(attempt.submittedAt)}
                  </Text>
                </View>
                <View style={styles.countsRow}>
                  <Text style={styles.countText}>Correct {attempt.correctCount}</Text>
                  <Text style={styles.countText}>Incorrect {attempt.incorrectCount}</Text>
                  <Text style={styles.countText}>Unanswered {attempt.unansweredCount}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Answer review</Text>
              <View style={styles.questionList}>
                {attempt.questions.map((answer, index) => {
                  const wasAnswered = Boolean(answer.selectedOption);
                  const statusLabel = !wasAnswered
                    ? "Unanswered"
                    : answer.isCorrect
                      ? "Correct"
                      : "Incorrect";
                  const statusColor = !wasAnswered
                    ? colors.textMuted
                    : answer.isCorrect
                      ? colors.accent
                      : colors.danger;
                  const statusBackground = !wasAnswered
                    ? colors.surfaceAlt
                    : answer.isCorrect
                      ? colors.accentSoft
                      : colors.dangerSoft;

                  return (
                    <View key={answer.questionId} style={styles.questionCard}>
                      <View style={styles.questionHeader}>
                        <Text style={styles.questionNumber}>QUESTION {index + 1}</Text>
                        <View style={[styles.answerStatus, { backgroundColor: statusBackground }]}>
                          <Text style={[styles.answerStatusText, { color: statusColor }]}>
                            {statusLabel}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.questionPrompt}>{answer.prompt}</Text>
                      <View style={styles.optionsList}>
                        {answer.options.map((option) => {
                          const isSelected = answer.selectedOption === option.key;
                          const isCorrect = answer.correctOption === option.key;
                          const optionStyle = isCorrect
                            ? styles.correctOption
                            : isSelected
                              ? styles.incorrectOption
                              : null;
                          const optionTextStyle = isCorrect
                            ? styles.correctOptionText
                            : isSelected
                              ? styles.incorrectOptionText
                              : null;

                          return (
                            <View
                              key={option.key}
                              style={[styles.optionRow, optionStyle]}
                            >
                              <Text style={[styles.optionKey, optionTextStyle]}>
                                {option.key}
                              </Text>
                              <Text style={[styles.optionText, optionTextStyle]}>
                                {option.text}
                              </Text>
                              {isCorrect ? (
                                <MaterialCommunityIcons
                                  name="check-circle"
                                  size={18}
                                  color={colors.accent}
                                />
                              ) : isSelected ? (
                                <MaterialCommunityIcons
                                  name="close-circle"
                                  size={18}
                                  color={colors.danger}
                                />
                              ) : null}
                            </View>
                          );
                        })}
                      </View>
                      <Text style={styles.marksText}>
                        {answer.awardedMarks} / {answer.marks}{" "}
                        {answer.marks === 1 ? "mark" : "marks"}
                      </Text>
                    </View>
                  );
                })}
              </View>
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
    summaryCard: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    scoreRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 10,
    },
    titleWrap: {
      flex: 1,
    },
    quizTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
    },
    topicText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
    },
    statusBadge: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 999,
    },
    passedBadge: {
      backgroundColor: colors.accentSoft,
    },
    retryBadge: {
      backgroundColor: colors.dangerSoft,
    },
    statusText: {
      fontSize: 10,
      fontWeight: "800",
    },
    passedText: {
      color: colors.accent,
    },
    retryText: {
      color: colors.danger,
    },
    scoreDetails: {
      paddingTop: 13,
      marginTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    scoreValue: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "900",
    },
    percentageText: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: "800",
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 5,
    },
    countsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 13,
    },
    countText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "700",
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 23,
      marginBottom: 12,
    },
    questionList: {
      gap: 12,
    },
    questionCard: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    questionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    questionNumber: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    answerStatus: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    answerStatusText: {
      fontSize: 10,
      fontWeight: "800",
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
      lineHeight: 22,
      marginTop: 10,
    },
    optionsList: {
      gap: 8,
      marginTop: 13,
    },
    optionRow: {
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    correctOption: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    incorrectOption: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    optionKey: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "900",
    },
    optionText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 13,
    },
    correctOptionText: {
      color: colors.accent,
      fontWeight: "700",
    },
    incorrectOptionText: {
      color: colors.danger,
      fontWeight: "700",
    },
    marksText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      textAlign: "right",
      marginTop: 10,
    },
    stateCard: {
      alignItems: "center",
      padding: 24,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      textAlign: "center",
      marginTop: 11,
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 8,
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
    retryButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
    },
  });
