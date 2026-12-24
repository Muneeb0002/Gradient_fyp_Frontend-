import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import { useMyQuizAttempts } from "../../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";

const PAGE_LIMIT = 20;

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
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.stateTitle}>Loading attempts</Text>
              <Text style={styles.stateText}>Fetching your quiz history...</Text>
            </View>
          ) : isError ? (
            <View style={styles.stateCard}>
              <View style={[styles.stateIconBox, styles.errorIconBox]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={32}
                  color={colors.danger}
                />
              </View>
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
              <View style={styles.stateIconBox}>
                <MaterialCommunityIcons
                  name="clipboard-text-clock-outline"
                  size={34}
                  color={colors.accent}
                />
              </View>
              <Text style={styles.stateTitle}>No attempts yet</Text>
              <Text style={styles.stateText}>
                Complete a quiz and your graded result will appear here.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={styles.primaryButton}
              >
                <MaterialCommunityIcons
                  name="creation"
                  size={18}
                  color={colors.buttonText}
                />
                <Text style={styles.primaryButtonText}>Browse quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Summary Strip */}
              <View style={styles.summaryStrip}>
                <View style={styles.countPill}>
                  <MaterialCommunityIcons
                    name="clipboard-list-outline"
                    size={15}
                    color={colors.accent}
                  />
                  <Text style={styles.countText}>
                    {total} {total === 1 ? "attempt" : "attempts"}
                  </Text>
                </View>
                {totalPages > 1 ? (
                  <Text style={styles.pageCaption}>
                    Page {page} of {totalPages}
                  </Text>
                ) : null}
              </View>

              <View style={styles.attemptList}>
                {attempts.map((attempt) => {
                  const hasBreakdown =
                    attempt.correctCount > 0 || attempt.incorrectCount > 0;
                  return (
                    <TouchableOpacity
                      key={attempt.attemptId}
                      activeOpacity={0.85}
                      onPress={() =>
                        router.push(`/quizzes/attempts/${attempt.attemptId}`)
                      }
                      style={styles.attemptCard}
                    >
                      <View
                        style={[
                          styles.cardAccentBar,
                          {
                            backgroundColor: attempt.passed
                              ? colors.accent
                              : colors.danger,
                          },
                        ]}
                      />
                      <View style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                          {attempt.subject ? (
                            <View style={styles.subjectBadge}>
                              <MaterialCommunityIcons
                                name="book-outline"
                                size={12}
                                color={colors.accent}
                              />
                              <Text style={styles.subjectText}>
                                {attempt.subject}
                              </Text>
                            </View>
                          ) : (
                            <View />
                          )}
                          <View
                            style={[
                              styles.statusBadge,
                              attempt.passed
                                ? styles.passedBadge
                                : styles.retryBadge,
                            ]}
                          >
                            <MaterialCommunityIcons
                              name={
                                attempt.passed
                                  ? "check-circle-outline"
                                  : "close-circle-outline"
                              }
                              size={12}
                              color={
                                attempt.passed ? colors.accent : colors.danger
                              }
                            />
                            <Text
                              style={[
                                styles.statusText,
                                attempt.passed
                                  ? styles.passedText
                                  : styles.retryText,
                              ]}
                            >
                              {attempt.passed ? "Passed" : "Not passed"}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.quizTitle} numberOfLines={2}>
                          {attempt.quizTitle}
                        </Text>
                        {attempt.topic ? (
                          <Text style={styles.topicText} numberOfLines={1}>
                            {attempt.topic}
                          </Text>
                        ) : null}

                        <View style={styles.cardFooter}>
                          <View style={styles.scoreBlock}>
                            <View
                              style={[
                                styles.percentPill,
                                attempt.passed
                                  ? styles.passedBadge
                                  : styles.retryBadge,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.percentPillText,
                                  attempt.passed
                                    ? styles.passedText
                                    : styles.retryText,
                                ]}
                              >
                                {attempt.percentage}%
                              </Text>
                            </View>
                            <View style={styles.scoreMetaCol}>
                              <Text style={styles.scoreValue}>
                                {attempt.obtainedMarks}/{attempt.totalMarks}{" "}
                                <Text style={styles.scoreUnit}>marks</Text>
                              </Text>
                              {hasBreakdown ? (
                                <Text style={styles.microBreakdown}>
                                  {attempt.correctCount} right ·{" "}
                                  {attempt.incorrectCount} wrong
                                </Text>
                              ) : null}
                            </View>
                          </View>

                          <View style={styles.dateWrap}>
                            <Text style={styles.dateText} numberOfLines={2}>
                              {formatSubmittedAt(attempt.submittedAt)}
                            </Text>
                            <View style={styles.chevronPill}>
                              <MaterialCommunityIcons
                                name="chevron-right"
                                size={18}
                                color={colors.textSecondary}
                              />
                            </View>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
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
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 48,
    },
    summaryStrip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 6,
      marginBottom: 12,
    },
    countPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    countText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "800",
    },
    pageCaption: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
    },
    attemptList: {
      gap: 12,
    },
    attemptCard: {
      borderRadius: 19,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.09,
          shadowRadius: 10,
        },
        android: { elevation: 2 },
      }),
    },
    cardAccentBar: {
      height: 3,
      width: "100%",
    },
    cardContent: {
      padding: 15,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    subjectBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    subjectText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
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
    quizTitle: {
      color: colors.textPrimary,
      fontSize: 16.5,
      lineHeight: 22,
      fontWeight: "800",
      marginTop: 12,
    },
    topicText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      marginTop: 4,
    },
    cardFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingTop: 12,
      marginTop: 13,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    scoreBlock: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    percentPill: {
      minWidth: 50,
      height: 36,
      paddingHorizontal: 8,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
    },
    percentPillText: {
      fontSize: 13,
      fontWeight: "900",
    },
    scoreMetaCol: {
      justifyContent: "center",
    },
    scoreValue: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "900",
    },
    scoreUnit: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "600",
    },
    microBreakdown: {
      color: colors.textMuted,
      fontSize: 10.5,
      fontWeight: "600",
      marginTop: 2,
    },
    dateWrap: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      flexShrink: 1,
      gap: 7,
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 10.5,
      lineHeight: 14,
      textAlign: "right",
      flexShrink: 1,
    },
    chevronPill: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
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
      width: 62,
      height: 62,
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
      fontSize: 17.5,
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
    primaryButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      marginTop: 18,
      paddingHorizontal: 20,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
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
      minHeight: 42,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 14,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    pageButtonDisabled: {
      opacity: 0.45,
    },
    pageButtonText: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: "700",
    },
    pageButtonTextDisabled: {
      color: colors.textMuted,
    },
    pageInfo: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "800",
    },
  });
