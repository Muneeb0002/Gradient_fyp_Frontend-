import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import { useMyQuizAttempts } from "../../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";

const PAGE_LIMIT = 20;

function formatSubmittedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Submission date unavailable"
    : date.toLocaleString();
}

export default function MyQuizAttemptsScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, isRefetching, refetch } =
    useMyQuizAttempts({ page, limit: PAGE_LIMIT });

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const attempts = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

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
                void refetch();
              }}
              tintColor={colors.accent}
            />
          }
        >
          <ScreenHeader
            onBack={() => router.back()}
            title="My attempts"
            subtitle="Your submitted quiz results and scores."
            icon="history"
          />

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading your attempts...</Text>
            </View>
          ) : isError ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={34}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Attempts unavailable</Text>
              <Text style={styles.stateText}>
                {getApiErrorMessage(error, "Your attempts could not be loaded.")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : attempts.length === 0 ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="clipboard-text-clock-outline"
                size={38}
                color={colors.textMuted}
              />
              <Text style={styles.stateTitle}>No attempts yet</Text>
              <Text style={styles.stateText}>
                Complete a quiz and your graded result will appear here.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Browse quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.countText}>
                {total} {total === 1 ? "attempt" : "attempts"}
              </Text>
              <View style={styles.attemptList}>
                {attempts.map((attempt) => (
                  <TouchableOpacity
                    key={attempt.attemptId}
                    activeOpacity={0.85}
                    onPress={() => router.push(`/quizzes/attempts/${attempt.attemptId}`)}
                    style={styles.attemptCard}
                  >
                    <View style={styles.cardHeader}>
                      {attempt.subject ? (
                        <View style={styles.subjectBadge}>
                          <Text style={styles.subjectText}>{attempt.subject}</Text>
                        </View>
                      ) : (
                        <View />
                      )}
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
                    <Text style={styles.quizTitle}>{attempt.quizTitle}</Text>
                    {attempt.topic ? (
                      <Text style={styles.topicText}>{attempt.topic}</Text>
                    ) : null}
                    <View style={styles.cardFooter}>
                      <View>
                        <Text style={styles.scoreValue}>
                          {attempt.obtainedMarks}/{attempt.totalMarks}
                        </Text>
                        <Text style={styles.scoreLabel}>marks · {attempt.percentage}%</Text>
                      </View>
                      <View style={styles.dateWrap}>
                        <Text style={styles.dateText}>
                          {formatSubmittedAt(attempt.submittedAt)}
                        </Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={20}
                          color={colors.textMuted}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {totalPages > 1 ? (
                <View style={styles.paginationRow}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={page <= 1}
                    onPress={() => setPage((prev) => Math.max(1, prev - 1))}
                    style={[
                      styles.pageButton,
                      page <= 1 && styles.pageButtonDisabled,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="chevron-left"
                      size={18}
                      color={page <= 1 ? colors.textMuted : colors.textPrimary}
                    />
                    <Text
                      style={[
                        styles.pageButtonText,
                        page <= 1 && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Previous
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.pageInfo}>
                    Page {page} of {totalPages}
                  </Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={page >= totalPages}
                    onPress={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    style={[
                      styles.pageButton,
                      page >= totalPages && styles.pageButtonDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pageButtonText,
                        page >= totalPages && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Next
                    </Text>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={18}
                      color={
                        page >= totalPages ? colors.textMuted : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                </View>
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
    countText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      marginBottom: 10,
    },
    attemptList: {
      gap: 12,
    },
    attemptCard: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    subjectBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
    },
    subjectText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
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
    quizTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 13,
    },
    topicText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
    },
    cardFooter: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: 12,
      paddingTop: 13,
      marginTop: 13,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    scoreValue: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "900",
    },
    scoreLabel: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 3,
    },
    dateWrap: {
      flexDirection: "row",
      alignItems: "center",
      flexShrink: 1,
      gap: 4,
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 10,
      textAlign: "right",
      flexShrink: 1,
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
    primaryButton: {
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
    },
    paginationRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 18,
      gap: 10,
    },
    pageButton: {
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    pageButtonDisabled: {
      opacity: 0.5,
    },
    pageButtonText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    pageButtonTextDisabled: {
      color: colors.textMuted,
    },
    pageInfo: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
  });
