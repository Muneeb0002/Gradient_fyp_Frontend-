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
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { useQuizAttemptDetail } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function formatSubmittedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Submission date unavailable"
    : date.toLocaleString();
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
            <View style={styles.resultCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.resultDescription}>Loading your result...</Text>
            </View>
          ) : !attemptId || isError || !attempt ? (
            <View style={styles.resultCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={40}
                color={colors.danger}
              />
              <Text style={styles.resultTitle}>Result unavailable</Text>
              <Text style={styles.resultDescription}>{errorMessage}</Text>
              {attemptId ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    void refetch();
                  }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={attemptId ? styles.secondaryButton : styles.primaryButton}
              >
                <Text
                  style={
                    attemptId ? styles.secondaryButtonText : styles.primaryButtonText
                  }
                >
                  Back to quizzes
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.resultCard}>
                <View
                  style={[
                    styles.resultIcon,
                    attempt.passed ? styles.passedIcon : styles.retryIcon,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={attempt.passed ? "trophy-outline" : "book-open-page-variant-outline"}
                    size={32}
                    color={attempt.passed ? colors.accent : colors.textSecondary}
                  />
                </View>
                <Text style={styles.resultTitle}>
                  {attempt.passed ? "Well done!" : "Keep practising"}
                </Text>
                <Text style={styles.resultDescription}>
                  {attempt.submittedAt
                    ? `Submitted ${formatSubmittedAt(attempt.submittedAt)}`
                    : "Graded and saved to your account."}
                </Text>
                <Text style={styles.scoreValue}>
                  {attempt.obtainedMarks}
                  <Text style={styles.scoreTotal}> / {attempt.totalMarks}</Text>
                </Text>
                <Text style={styles.scoreLabel}>marks obtained</Text>
                <View style={styles.percentageBadge}>
                  <Text style={styles.percentageText}>{attempt.percentage}%</Text>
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

              <View style={styles.breakdownCard}>
                <Text style={styles.breakdownTitle}>Answer summary</Text>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Correct</Text>
                  <Text style={styles.breakdownValue}>{attempt.correctCount}</Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Incorrect</Text>
                  <Text style={styles.breakdownValue}>{attempt.incorrectCount}</Text>
                </View>
                <View style={[styles.breakdownRow, styles.lastBreakdownRow]}>
                  <Text style={styles.breakdownLabel}>Unanswered</Text>
                  <Text style={styles.breakdownValue}>{attempt.unansweredCount}</Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push(`/quizzes/attempts/${attempt.attemptId}`)
                }
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Review answers</Text>
                <MaterialCommunityIcons name="arrow-right" size={19} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace("/quizzes/attempts")}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>View all attempts</Text>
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
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    resultCard: {
      alignItems: "center",
      padding: 22,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    resultIcon: {
      width: 64,
      height: 64,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 22,
      marginBottom: 12,
    },
    passedIcon: {
      backgroundColor: colors.accentSoft,
    },
    retryIcon: {
      backgroundColor: colors.surfaceAlt,
    },
    resultTitle: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "900",
      textAlign: "center",
    },
    resultDescription: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 18,
      textAlign: "center",
      marginTop: 8,
    },
    scoreValue: {
      color: colors.accent,
      fontSize: 42,
      fontWeight: "900",
      marginTop: 18,
    },
    scoreTotal: {
      color: colors.textMuted,
      fontSize: 21,
      fontWeight: "700",
    },
    scoreLabel: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: -3,
    },
    percentageBadge: {
      marginTop: 14,
      paddingHorizontal: 15,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
    },
    percentageText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    statusBadge: {
      marginTop: 10,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    passedBadge: {
      backgroundColor: colors.accentSoft,
    },
    retryBadge: {
      backgroundColor: colors.surfaceAlt,
    },
    statusText: {
      fontSize: 12,
      fontWeight: "800",
    },
    passedText: {
      color: colors.accent,
    },
    retryText: {
      color: colors.textSecondary,
    },
    breakdownCard: {
      padding: 17,
      marginTop: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    breakdownTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "800",
      marginBottom: 7,
    },
    breakdownRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    lastBreakdownRow: {
      borderBottomWidth: 0,
    },
    breakdownLabel: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    breakdownValue: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 18,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "800",
    },
    secondaryButton: {
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 6,
      paddingHorizontal: 18,
    },
    secondaryButtonText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
  });
