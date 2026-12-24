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
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { useQuizAttemptDetail } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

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

export default function QuizResultScreen() {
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
    ? "This quiz result is missing its attempt ID."
    : isError
      ? getApiErrorMessage(error, "The quiz result could not be loaded.")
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
            onBack={() => router.replace("/quizzes")}
            title="Quiz result"
            subtitle={attempt?.quizTitle || "Your attempt"}
            icon="chart-box-outline"
          />

          {isLoading ? (
            <View style={styles.stateCard}>
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.resultTitle}>Loading result</Text>
              <Text style={styles.resultDescription}>
                Fetching your graded quiz summary...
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
              <Text style={styles.resultTitle}>Result unavailable</Text>
              <Text style={styles.resultDescription}>{errorMessage}</Text>
              {attemptId ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    void refetch();
                  }}
                  style={styles.retryButton}
                >
                  <Text style={styles.primaryButtonText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={attemptId ? styles.secondaryButton : styles.retryButton}
              >
                <Text
                  style={
                    attemptId
                      ? styles.secondaryButtonText
                      : styles.primaryButtonText
                  }
                >
                  Back to quizzes
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Hero Score Card */}
              <View style={styles.heroCard}>
                <View
                  style={[
                    styles.statusTopBar,
                    {
                      backgroundColor: attempt.passed
                        ? colors.accent
                        : colors.danger,
                    },
                  ]}
                />
                <LinearGradient
                  colors={
                    attempt.passed
                      ? [colors.accentGradientStart, colors.accentGradientEnd]
                      : [colors.dangerSoft, "transparent"]
                  }
                  style={styles.heroBody}
                >
                  <View
                    style={[
                      styles.resultIcon,
                      attempt.passed ? styles.passedIcon : styles.retryIcon,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={
                        attempt.passed
                          ? "trophy-outline"
                          : "book-open-page-variant-outline"
                      }
                      size={32}
                      color={attempt.passed ? colors.accent : colors.danger}
                    />
                  </View>

                  <Text style={styles.resultTitle}>
                    {attempt.passed ? "Well done!" : "Keep practising"}
                  </Text>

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
                      size={14}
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

                  <View style={styles.scoreShowcase}>
                    <View style={styles.scoreNumbersCol}>
                      <Text style={styles.scoreCaption}>Marks obtained</Text>
                      <Text
                        style={[
                          styles.scoreValue,
                          !attempt.passed && { color: colors.danger },
                        ]}
                      >
                        {attempt.obtainedMarks}
                        <Text style={styles.scoreTotal}>
                          {" "}
                          / {attempt.totalMarks}
                        </Text>
                      </Text>
                      {attempt.passingPercentage > 0 ? (
                        <Text style={styles.passMarkText}>
                          Pass mark: {attempt.passingPercentage}%
                        </Text>
                      ) : null}
                    </View>

                    <View
                      style={[
                        styles.percentageCircle,
                        attempt.passed
                          ? styles.percentageCirclePassed
                          : styles.percentageCircleRetry,
                      ]}
                    >
                      <Text
                        style={[
                          styles.percentageText,
                          attempt.passed
                            ? styles.passedText
                            : styles.retryText,
                        ]}
                      >
                        {attempt.percentage}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.timestampRow}>
                    <MaterialCommunityIcons
                      name="clock-check-outline"
                      size={14}
                      color={colors.textMuted}
                    />
                    <Text style={styles.timestampText}>
                      {attempt.submittedAt
                        ? `Submitted ${formatSubmittedAt(attempt.submittedAt)}`
                        : "Graded and saved to your account."}
                    </Text>
                  </View>
                </LinearGradient>
              </View>

              {/* 3-Tile Performance Breakdown */}
              <View style={styles.breakdownCard}>
                <View style={styles.breakdownHeader}>
                  <MaterialCommunityIcons
                    name="chart-donut"
                    size={19}
                    color={colors.accent}
                  />
                  <Text style={styles.breakdownTitle}>
                    Performance Breakdown
                  </Text>
                </View>

                <View style={styles.breakdownGrid}>
                  <View style={[styles.breakdownTile, styles.correctTile]}>
                    <MaterialCommunityIcons
                      name="check-circle-outline"
                      size={22}
                      color={colors.accent}
                    />
                    <Text style={[styles.tileValue, { color: colors.accent }]}>
                      {attempt.correctCount}
                    </Text>
                    <Text style={styles.tileLabel}>Correct</Text>
                  </View>

                  <View style={[styles.breakdownTile, styles.incorrectTile]}>
                    <MaterialCommunityIcons
                      name="close-circle-outline"
                      size={22}
                      color={colors.danger}
                    />
                    <Text style={[styles.tileValue, { color: colors.danger }]}>
                      {attempt.incorrectCount}
                    </Text>
                    <Text style={styles.tileLabel}>Incorrect</Text>
                  </View>

                  <View style={[styles.breakdownTile, styles.skippedTile]}>
                    <MaterialCommunityIcons
                      name="minus-circle-outline"
                      size={22}
                      color={colors.textMuted}
                    />
                    <Text style={styles.tileValue}>
                      {attempt.unansweredCount}
                    </Text>
                    <Text style={styles.tileLabel}>Skipped</Text>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push(`/quizzes/attempts/${attempt.attemptId}`)
                }
                style={styles.primaryButton}
              >
                <MaterialCommunityIcons
                  name="text-box-check-outline"
                  size={20}
                  color={colors.buttonText}
                />
                <Text style={styles.primaryButtonText}>Review Answers</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={19}
                  color={colors.buttonText}
                />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => router.replace("/quizzes/attempts")}
                style={styles.secondaryButton}
              >
                <MaterialCommunityIcons
                  name="history"
                  size={19}
                  color={colors.textPrimary}
                />
                <Text style={styles.secondaryButtonText}>View All Attempts</Text>
              </TouchableOpacity>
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
    stateCard: {
      alignItems: "center",
      padding: 26,
      marginTop: 8,
      borderRadius: 22,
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
      marginBottom: 14,
    },
    errorIconBox: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    heroCard: {
      marginTop: 8,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 14,
        },
        android: { elevation: 4 },
      }),
    },
    statusTopBar: {
      height: 4,
      width: "100%",
    },
    heroBody: {
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 22,
      paddingBottom: 18,
    },
    resultIcon: {
      width: 64,
      height: 64,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 20,
      borderWidth: 1,
      marginBottom: 12,
    },
    passedIcon: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    retryIcon: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    resultTitle: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "900",
      textAlign: "center",
    },
    resultDescription: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 7,
    },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 10,
      paddingHorizontal: 12,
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
      fontSize: 12,
      fontWeight: "800",
    },
    passedText: {
      color: colors.accent,
    },
    retryText: {
      color: colors.danger,
    },
    scoreShowcase: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 20,
      padding: 15,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    scoreNumbersCol: {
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
    scoreValue: {
      color: colors.accent,
      fontSize: 34,
      fontWeight: "900",
      marginTop: 2,
    },
    scoreTotal: {
      color: colors.textMuted,
      fontSize: 19,
      fontWeight: "700",
    },
    passMarkText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "600",
      marginTop: 2,
    },
    percentageCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
    },
    percentageCirclePassed: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    percentageCircleRetry: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    percentageText: {
      fontSize: 17,
      fontWeight: "900",
    },
    timestampRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 14,
    },
    timestampText: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "600",
      textAlign: "center",
    },
    breakdownCard: {
      padding: 16,
      marginTop: 14,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    breakdownHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 13,
    },
    breakdownTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "800",
    },
    breakdownGrid: {
      flexDirection: "row",
      gap: 10,
    },
    breakdownTile: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 8,
      borderRadius: 15,
      borderWidth: 1,
    },
    correctTile: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    incorrectTile: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    skippedTile: {
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.cardBorder,
    },
    tileValue: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "900",
      marginTop: 6,
    },
    tileLabel: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      marginTop: 2,
    },
    primaryButton: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 18,
      paddingHorizontal: 18,
      borderRadius: 16,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.24,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
    retryButton: {
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 22,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
    secondaryButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 10,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
  });
