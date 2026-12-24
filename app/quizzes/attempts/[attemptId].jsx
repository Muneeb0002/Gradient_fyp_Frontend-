import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Platform,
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
  if (!value) return "Submission date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Submission date unavailable";
  }
  try {
    const datePart = date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
    return `${datePart} · ${timePart}`;
  } catch {
    return date.toLocaleString();
  }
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
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.stateTitle}>Loading review</Text>
              <Text style={styles.stateText}>
                Fetching your answer breakdown...
              </Text>
            </View>
          ) : !attemptId || isError || !attempt ? (
            <View style={styles.stateCard}>
              <View style={[styles.stateIconBox, styles.errorIconBox]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={32}
                  color={colors.danger}
                />
              </View>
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
              {/* Hero Attempt Summary Card */}
              <View style={styles.summaryCard}>
                <View
                  style={[
                    styles.summaryTopBar,
                    {
                      backgroundColor: attempt.passed
                        ? colors.accent
                        : colors.danger,
                    },
                  ]}
                />
                <View style={styles.summaryBody}>
                  <View style={styles.badgesRow}>
                    {attempt.subject ? (
                      <View style={styles.subjectBadge}>
                        <MaterialCommunityIcons
                          name="book-outline"
                          size={12}
                          color={colors.accent}
                        />
                        <Text style={styles.subjectBadgeText}>
                          {attempt.subject}
                        </Text>
                      </View>
                    ) : null}
                    {attempt.topic ? (
                      <View style={styles.topicBadge}>
                        <Text style={styles.topicBadgeText} numberOfLines={1}>
                          {attempt.topic}
                        </Text>
                      </View>
                    ) : null}
                    <View
                      style={[
                        styles.statusBadge,
                        attempt.passed ? styles.passedBadge : styles.retryBadge,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={
                          attempt.passed
                            ? "check-circle-outline"
                            : "close-circle-outline"
                        }
                        size={12}
                        color={attempt.passed ? colors.accent : colors.danger}
                      />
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

                  <View style={styles.scoreRow}>
                    <View style={styles.scoreLeft}>
                      <Text style={styles.scoreCaption}>Score achieved</Text>
                      <View style={styles.scoreValueRow}>
                        <Text
                          style={[
                            styles.scoreValue,
                            !attempt.passed && { color: colors.danger },
                          ]}
                        >
                          {attempt.obtainedMarks}
                        </Text>
                        <Text style={styles.scoreDivider}>
                          / {attempt.totalMarks}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.percentCircle,
                        attempt.passed
                          ? styles.percentCirclePassed
                          : styles.percentCircleRetry,
                      ]}
                    >
                      <Text
                        style={[
                          styles.percentCircleText,
                          attempt.passed ? styles.passedText : styles.retryText,
                        ]}
                      >
                        {attempt.percentage}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.countsRow}>
                    <View style={[styles.countChip, styles.correctChip]}>
                      <MaterialCommunityIcons
                        name="check-circle-outline"
                        size={13}
                        color={colors.accent}
                      />
                      <Text style={[styles.countChipText, styles.passedText]}>
                        Correct: {attempt.correctCount}
                      </Text>
                    </View>
                    <View style={[styles.countChip, styles.incorrectChip]}>
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={13}
                        color={colors.danger}
                      />
                      <Text style={[styles.countChipText, styles.retryText]}>
                        Incorrect: {attempt.incorrectCount}
                      </Text>
                    </View>
                    <View style={styles.countChip}>
                      <MaterialCommunityIcons
                        name="minus-circle-outline"
                        size={13}
                        color={colors.textMuted}
                      />
                      <Text style={styles.countChipText}>
                        Unanswered: {attempt.unansweredCount}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.timestampFooter}>
                    <MaterialCommunityIcons
                      name="clock-check-outline"
                      size={14}
                      color={colors.textMuted}
                    />
                    <Text style={styles.dateText}>
                      Submitted {formatSubmittedAt(attempt.submittedAt)}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Answer Review Section */}
              <View style={styles.sectionHeaderRow}>
                <MaterialCommunityIcons
                  name="format-list-checks"
                  size={20}
                  color={colors.accent}
                />
                <Text style={styles.sectionTitle}>
                  Question-by-Question Review
                </Text>
              </View>

              <View style={styles.questionList}>
                {attempt.questions.map((answer, index) => {
                  const wasAnswered = Boolean(answer.selectedOption);
                  const statusLabel = !wasAnswered
                    ? "Unanswered"
                    : answer.isCorrect
                      ? "Correct"
                      : "Incorrect";
                  const statusIcon = !wasAnswered
                    ? "minus-circle-outline"
                    : answer.isCorrect
                      ? "check-circle-outline"
                      : "close-circle-outline";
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
                  const statusBorder = !wasAnswered
                    ? colors.cardBorder
                    : answer.isCorrect
                      ? colors.accentBorder
                      : colors.dangerBorder;

                  return (
                    <View key={answer.questionId} style={styles.questionCard}>
                      <View style={styles.questionHeader}>
                        <View style={styles.questionBadge}>
                          <Text style={styles.questionNumber}>
                            QUESTION {index + 1}
                          </Text>
                        </View>
                        <View style={styles.headerRightPills}>
                          <View style={styles.marksPill}>
                            <Text style={styles.marksPillText}>
                              {answer.awardedMarks}/{answer.marks}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.answerStatus,
                              {
                                backgroundColor: statusBackground,
                                borderColor: statusBorder,
                              },
                            ]}
                          >
                            <MaterialCommunityIcons
                              name={statusIcon}
                              size={12}
                              color={statusColor}
                            />
                            <Text
                              style={[
                                styles.answerStatusText,
                                { color: statusColor },
                              ]}
                            >
                              {statusLabel}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <Text style={styles.questionPrompt}>{answer.prompt}</Text>

                      <View style={styles.optionsList}>
                        {answer.options.map((option) => {
                          const isSelected = answer.selectedOption === option.key;
                          const isCorrect = answer.correctOption === option.key;
                          const isWrongSelection = isSelected && !isCorrect;

                          return (
                            <View
                              key={option.key}
                              style={[
                                styles.optionRow,
                                isCorrect && styles.correctOption,
                                isWrongSelection && styles.incorrectOption,
                              ]}
                            >
                              <View
                                style={[
                                  styles.optionKeyBox,
                                  isCorrect && styles.correctKeyBox,
                                  isWrongSelection && styles.incorrectKeyBox,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.optionKey,
                                    isCorrect && styles.correctKeyText,
                                    isWrongSelection && styles.incorrectKeyText,
                                  ]}
                                >
                                  {option.key}
                                </Text>
                              </View>
                              <Text
                                style={[
                                  styles.optionText,
                                  isCorrect && styles.correctOptionText,
                                  isWrongSelection && styles.incorrectOptionText,
                                ]}
                              >
                                {option.text}
                              </Text>
                              {isCorrect ? (
                                <View style={styles.optionTagCorrect}>
                                  <Text style={styles.optionTagCorrectText}>
                                    Correct
                                  </Text>
                                  <MaterialCommunityIcons
                                    name="check-circle"
                                    size={15}
                                    color={colors.accent}
                                  />
                                </View>
                              ) : isWrongSelection ? (
                                <View style={styles.optionTagWrong}>
                                  <Text style={styles.optionTagWrongText}>
                                    Your pick
                                  </Text>
                                  <MaterialCommunityIcons
                                    name="close-circle"
                                    size={15}
                                    color={colors.danger}
                                  />
                                </View>
                              ) : null}
                            </View>
                          );
                        })}
                      </View>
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
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 48,
    },
    summaryCard: {
      marginTop: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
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
    summaryTopBar: {
      height: 4,
      width: "100%",
    },
    summaryBody: {
      padding: 17,
    },
    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 7,
      marginBottom: 14,
    },
    subjectBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    subjectBadgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    topicBadge: {
      maxWidth: "100%",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    topicBadgeText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: 1,
    },
    passedBadge: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    retryBadge: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    statusText: {
      fontSize: 10.5,
      fontWeight: "800",
    },
    passedText: {
      color: colors.accent,
    },
    retryText: {
      color: colors.danger,
    },
    scoreRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    scoreLeft: {
      flex: 1,
      paddingRight: 10,
    },
    scoreCaption: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    scoreValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      marginTop: 2,
    },
    scoreValue: {
      color: colors.accent,
      fontSize: 36,
      fontWeight: "900",
    },
    scoreDivider: {
      color: colors.textMuted,
      fontSize: 20,
      fontWeight: "700",
    },
    percentCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
    },
    percentCirclePassed: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    percentCircleRetry: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    percentCircleText: {
      fontSize: 16,
      fontWeight: "900",
    },
    countsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 14,
    },
    countChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    correctChip: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    incorrectChip: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    countChipText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "800",
    },
    timestampFooter: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 13,
      paddingTop: 11,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "600",
    },
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 24,
      marginBottom: 12,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 16.5,
      fontWeight: "800",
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
    questionBadge: {
      paddingHorizontal: 9,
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
      letterSpacing: 0.7,
    },
    headerRightPills: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    marksPill: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    marksPillText: {
      color: colors.textSecondary,
      fontSize: 10.5,
      fontWeight: "800",
    },
    answerStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    answerStatusText: {
      fontSize: 10.5,
      fontWeight: "800",
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
      lineHeight: 22,
      marginTop: 12,
    },
    optionsList: {
      gap: 8,
      marginTop: 13,
    },
    optionRow: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 12,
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
    optionKeyBox: {
      width: 28,
      height: 28,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    correctKeyBox: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    incorrectKeyBox: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
    optionKey: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "900",
    },
    correctKeyText: {
      color: colors.buttonText,
    },
    incorrectKeyText: {
      color: colors.buttonText,
    },
    optionText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    correctOptionText: {
      color: colors.accent,
      fontWeight: "700",
    },
    incorrectOptionText: {
      color: colors.danger,
      fontWeight: "700",
    },
    optionTagCorrect: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingLeft: 4,
    },
    optionTagCorrectText: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "800",
    },
    optionTagWrong: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingLeft: 4,
    },
    optionTagWrongText: {
      color: colors.danger,
      fontSize: 10,
      fontWeight: "800",
    },
    stateCard: {
      alignItems: "center",
      padding: 26,
      marginTop: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateIconBox: {
      width: 60,
      height: 60,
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
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      textAlign: "center",
      marginTop: 14,
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 7,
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
    retryButtonText: {
      color: colors.buttonText,
      fontSize: 14,
      fontWeight: "800",
    },
  });
