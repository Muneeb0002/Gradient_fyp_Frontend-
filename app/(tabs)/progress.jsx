import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AssessmentResultCard from "../../components/assessments/AssessmentResultCard";
import AppDecor from "../../components/shared/AppDecor";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { ASSESSMENT_SUBJECTS } from "../../src/assessments.api.js";
import {
  useAssessmentHistory,
  useAssessmentProgress,
} from "../../src/hooks/useAssessments";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function formatLabel(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function clampPercentage(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export default function ProgressScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const progressQuery = useAssessmentProgress(selectedSubject);
  const historyQuery = useAssessmentHistory(selectedSubject);

  const progress = progressQuery.data;
  const assessments = useMemo(
    () => historyQuery.data?.assessments ?? [],
    [historyQuery.data?.assessments]
  );

  const isInitialLoading = progressQuery.isLoading && historyQuery.isLoading;
  const isRefreshing =
    (progressQuery.isRefetching && !progressQuery.isLoading) ||
    (historyQuery.isRefetching && !historyQuery.isLoading);

  const bothFailed = progressQuery.isError && historyQuery.isError;
  const partialError =
    (progressQuery.isError || historyQuery.isError) && !bothFailed;

  const progressTotal = progress?.total_assessments ?? 0;
  const progressAvg = progress?.average_percentage;
  const historyTotal = historyQuery.data?.total ?? assessments.length;

  const totalAssessments = Math.max(
    progressTotal,
    historyTotal,
    assessments.length
  );

  const averagePercentage = useMemo(() => {
    if (typeof progressAvg === "number" && Number.isFinite(progressAvg)) {
      return clampPercentage(progressAvg);
    }
    if (assessments.length > 0) {
      const sum = assessments.reduce((acc, item) => acc + (item.percentage || 0), 0);
      return clampPercentage(sum / assessments.length);
    }
    return null;
  }, [progressAvg, assessments]);

  const subjectSummaries = useMemo(
    () => progress?.subject_summaries ?? [],
    [progress?.subject_summaries]
  );
  const practicePriorities = progress?.practice_priorities ?? [];
  const skillProgress = progress?.skill_progress ?? [];

  const subjectsCount = useMemo(() => {
    if (subjectSummaries.length > 0) {
      return subjectSummaries.length;
    }
    const unique = new Set(
      assessments.map((item) => item.subject?.trim().toLowerCase()).filter(Boolean)
    );
    return unique.size;
  }, [subjectSummaries, assessments]);

  const isEmpty =
    !isInitialLoading &&
    !progressQuery.isLoading &&
    !historyQuery.isLoading &&
    !bothFailed &&
    totalAssessments === 0 &&
    assessments.length === 0 &&
    subjectSummaries.length === 0 &&
    practicePriorities.length === 0 &&
    skillProgress.length === 0;

  const handleRefresh = () => {
    void progressQuery.refetch();
    void historyQuery.refetch();
  };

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
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent}
            />
          }
        >
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Your Progress</Text>
              <Text style={styles.subtitle}>
                AI assessment insights & history
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/assessments")}
              style={styles.evaluatePill}
            >
              <MaterialCommunityIcons
                name="file-check-outline"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.evaluatePillText}>Evaluate</Text>
            </TouchableOpacity>
          </View>

          {/* Subject Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedSubject("")}
              style={[
                styles.filterChip,
                !selectedSubject && styles.filterChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  !selectedSubject && styles.filterChipTextSelected,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {ASSESSMENT_SUBJECTS.map((item) => {
              const selected = selectedSubject === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  activeOpacity={0.8}
                  onPress={() =>
                    setSelectedSubject((prev) =>
                      prev === item.value ? "" : item.value
                    )
                  }
                  style={[
                    styles.filterChip,
                    selected && styles.filterChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selected && styles.filterChipTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Loading State */}
          {isInitialLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading your progress...</Text>
            </View>
          ) : bothFailed ? (
            /* Both Queries Failed */
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={38}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Progress unavailable</Text>
              <Text style={styles.stateText}>
                {getApiErrorMessage(
                  progressQuery.error || historyQuery.error,
                  "Could not load your assessment progress."
                )}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleRefresh}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : isEmpty ? (
            /* Empty State */
            <View style={styles.stateCard}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons
                  name="chart-timeline"
                  size={40}
                  color={colors.accent}
                />
              </View>
              <Text style={styles.stateTitle}>
                {selectedSubject
                  ? `No ${formatLabel(selectedSubject)} assessments yet`
                  : "No assessments yet"}
              </Text>
              <Text style={styles.stateText}>
                {selectedSubject
                  ? "Evaluate an answer in this subject or switch back to All subjects."
                  : "Evaluate your first written answer to track scores, weak areas, and skill growth."}
              </Text>
              {selectedSubject ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setSelectedSubject("")}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>
                    Show all subjects
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push("/assessments")}
                style={styles.primaryButton}
              >
                <MaterialCommunityIcons
                  name="file-check-outline"
                  size={18}
                  color={colors.buttonText}
                />
                <Text style={styles.primaryButtonText}>Evaluate an answer</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Partial Error Banner */}
              {partialError ? (
                <View style={styles.warningBanner}>
                  <MaterialCommunityIcons
                    name="alert-circle-outline"
                    size={18}
                    color={colors.danger}
                  />
                  <Text style={styles.warningBannerText}>
                    {progressQuery.isError
                      ? "Could not refresh summary stats. Showing available history."
                      : "Could not refresh assessment history. Showing summary stats."}
                  </Text>
                </View>
              ) : null}

              {/* Overview Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{totalAssessments}</Text>
                  <Text style={styles.statLabel}>Assessments</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>
                    {averagePercentage !== null ? `${averagePercentage}%` : "—"}
                  </Text>
                  <Text style={styles.statLabel}>Avg score</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{subjectsCount}</Text>
                  <Text style={styles.statLabel}>
                    {subjectsCount === 1 ? "Subject" : "Subjects"}
                  </Text>
                </View>
              </View>

              {/* Subject Summaries */}
              {subjectSummaries.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <MaterialCommunityIcons
                      name="book-education-outline"
                      size={19}
                      color={colors.accent}
                    />
                    <Text style={styles.sectionTitle}>Subject summaries</Text>
                  </View>
                  <View style={styles.listGap}>
                    {subjectSummaries.map((item, index) => {
                      const pct =
                        item.average_percentage !== null
                          ? clampPercentage(item.average_percentage)
                          : null;
                      const isLow = pct !== null && pct < 50;
                      return (
                        <View
                          key={`${item.subject}-${index}`}
                          style={styles.card}
                        >
                          <View style={styles.rowBetween}>
                            <Text style={styles.cardTitle}>
                              {formatLabel(item.subject)}
                            </Text>
                            <Text
                              style={[
                                styles.percentValue,
                                isLow && { color: colors.danger },
                              ]}
                            >
                              {pct !== null ? `${pct}%` : "—"}
                            </Text>
                          </View>
                          <Text style={styles.cardMeta}>
                            {item.count}{" "}
                            {item.count === 1 ? "assessment" : "assessments"}
                            {item.marks_awarded !== null &&
                            item.marks_available !== null
                              ? ` · ${item.marks_awarded}/${item.marks_available} marks`
                              : ""}
                          </Text>
                          {pct !== null ? (
                            <View style={styles.progressTrack}>
                              <View
                                style={[
                                  styles.progressFill,
                                  {
                                    width: `${pct}%`,
                                    backgroundColor: isLow
                                      ? colors.danger
                                      : colors.accent,
                                  },
                                ]}
                              />
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* Practice Priorities */}
              {practicePriorities.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <MaterialCommunityIcons
                      name="target"
                      size={19}
                      color={colors.danger}
                    />
                    <Text style={styles.sectionTitle}>Practice priorities</Text>
                  </View>
                  <View style={styles.listGap}>
                    {practicePriorities.map((item, index) => (
                      <View key={`priority-${index}`} style={styles.card}>
                        <View style={styles.priorityHeader}>
                          <Text style={styles.priorityTitle}>{item.title}</Text>
                          {item.priority ? (
                            <View style={styles.priorityBadge}>
                              <Text style={styles.priorityBadgeText}>
                                {formatLabel(item.priority)}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <View style={styles.badgesRow}>
                          {item.subject ? (
                            <View style={styles.subjectBadge}>
                              <Text style={styles.subjectBadgeText}>
                                {formatLabel(item.subject)}
                              </Text>
                            </View>
                          ) : null}
                          {item.average_percentage !== null ? (
                            <View style={styles.neutralBadge}>
                              <Text style={styles.neutralBadgeText}>
                                Avg {clampPercentage(item.average_percentage)}%
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        {item.reason ? (
                          <Text style={styles.bodyText}>{item.reason}</Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {/* Skill Progress */}
              {skillProgress.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <MaterialCommunityIcons
                      name="trending-up"
                      size={19}
                      color={colors.accent}
                    />
                    <Text style={styles.sectionTitle}>Skill progress</Text>
                  </View>
                  <View style={styles.listGap}>
                    {skillProgress.map((item, index) => {
                      const pct =
                        item.average_percentage !== null
                          ? clampPercentage(item.average_percentage)
                          : null;
                      const isLow = pct !== null && pct < 50;
                      return (
                        <View
                          key={`${item.skill}-${index}`}
                          style={styles.card}
                        >
                          <View style={styles.rowBetween}>
                            <Text style={styles.cardTitle}>
                              {formatLabel(item.skill)}
                            </Text>
                            <Text
                              style={[
                                styles.percentValue,
                                isLow && { color: colors.danger },
                              ]}
                            >
                              {pct !== null ? `${pct}%` : "—"}
                            </Text>
                          </View>
                          {item.count > 0 || item.trend ? (
                            <Text style={styles.cardMeta}>
                              {[
                                item.count > 0
                                  ? `${item.count} ${item.count === 1 ? "check" : "checks"}`
                                  : "",
                                item.trend
                                  ? `Trend: ${formatLabel(item.trend)}`
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </Text>
                          ) : null}
                          {pct !== null ? (
                            <View style={styles.progressTrack}>
                              <View
                                style={[
                                  styles.progressFill,
                                  {
                                    width: `${pct}%`,
                                    backgroundColor: isLow
                                      ? colors.danger
                                      : colors.accent,
                                  },
                                ]}
                              />
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* Past Assessments History */}
              {assessments.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <MaterialCommunityIcons
                      name="history"
                      size={19}
                      color={colors.accent}
                    />
                    <Text style={styles.sectionTitle}>Past assessments</Text>
                    <Text style={styles.sectionCount}>
                      {assessments.length}
                    </Text>
                  </View>
                  <View style={styles.listGap}>
                    {assessments.map((item, index) => {
                      const dateLabel = formatDate(item.created_at);
                      const isLow = item.percentage < 50;
                      return (
                        <TouchableOpacity
                          key={item.assessment_id || `history-${index}`}
                          activeOpacity={0.85}
                          onPress={() => setSelectedAssessment(item)}
                          style={styles.card}
                        >
                          <View style={styles.historyTopRow}>
                            <View style={styles.badgesRowInline}>
                              {item.subject ? (
                                <View style={styles.subjectBadge}>
                                  <Text style={styles.subjectBadgeText}>
                                    {formatLabel(item.subject)}
                                  </Text>
                                </View>
                              ) : null}
                              {item.topic_tag ? (
                                <View style={styles.neutralBadge}>
                                  <Text
                                    style={styles.neutralBadgeText}
                                    numberOfLines={1}
                                  >
                                    {item.topic_tag}
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                            <View
                              style={[
                                styles.scorePill,
                                isLow && styles.scorePillLow,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.scorePillText,
                                  isLow && { color: colors.danger },
                                ]}
                              >
                                {item.marks_awarded}/{item.marks_available} (
                                {item.percentage}%)
                              </Text>
                            </View>
                          </View>

                          <Text
                            style={styles.historyQuestion}
                            numberOfLines={2}
                          >
                            {item.question_text || "Untitled question"}
                          </Text>

                          <View style={styles.historyFooter}>
                            <View style={styles.historyFooterMeta}>
                              {dateLabel ? (
                                <Text style={styles.cardMeta}>{dateLabel}</Text>
                              ) : null}
                              {item.provisional ? (
                                <Text style={styles.provisionalText}>
                                  Provisional
                                </Text>
                              ) : null}
                            </View>
                            <MaterialCommunityIcons
                              name="chevron-right"
                              size={19}
                              color={colors.textMuted}
                            />
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>

        {/* Assessment Detail Modal */}
        <Modal
          visible={Boolean(selectedAssessment)}
          animationType="slide"
          onRequestClose={() => setSelectedAssessment(null)}
        >
          <LinearGradient
            colors={[
              colors.backgroundStart,
              colors.backgroundMiddle,
              colors.backgroundEnd,
            ]}
            style={{ flex: 1 }}
          >
            <AppDecor />
            <SafeAreaView style={{ flex: 1 }}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Assessment detail</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedAssessment(null)}
                  style={styles.modalCloseBtn}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={22}
                    color={colors.textPrimary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                {selectedAssessment ? (
                  <>
                    <View style={[styles.card, { marginBottom: 14 }]}>
                      {selectedAssessment.question_text ? (
                        <View>
                          <Text style={styles.qaLabel}>Question</Text>
                          <Text style={styles.qaText}>
                            {selectedAssessment.question_text}
                          </Text>
                        </View>
                      ) : null}
                      {selectedAssessment.question_text &&
                      selectedAssessment.answer_text ? (
                        <View style={styles.qaDivider} />
                      ) : null}
                      {selectedAssessment.answer_text ? (
                        <View>
                          <Text style={styles.qaLabel}>Your answer</Text>
                          <Text style={styles.qaText}>
                            {selectedAssessment.answer_text}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <AssessmentResultCard assessment={selectedAssessment} />
                  </>
                ) : null}
              </ScrollView>
            </SafeAreaView>
          </LinearGradient>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 110,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 16,
      paddingTop: 4,
    },
    headerCopy: {
      flex: 1,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 24,
      fontWeight: "800",
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 3,
    },
    evaluatePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 13,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    evaluatePillText: {
      color: colors.accent,
      fontSize: 12.5,
      fontWeight: "800",
    },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingBottom: 16,
    },
    filterChip: {
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    filterChipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    filterChipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    filterChipTextSelected: {
      color: colors.accent,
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
    emptyIconWrap: {
      width: 78,
      height: 78,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginBottom: 8,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      textAlign: "center",
      marginTop: 10,
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 8,
    },
    primaryButton: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 16,
      paddingHorizontal: 20,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 13.5,
      fontWeight: "800",
    },
    secondaryButton: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 14,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    warningBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      padding: 12,
      marginBottom: 14,
      borderRadius: 14,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    warningBannerText: {
      flex: 1,
      color: colors.danger,
      fontSize: 12.5,
      lineHeight: 17,
      fontWeight: "600",
    },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 20,
    },
    statBox: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 15,
      paddingHorizontal: 8,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statValue: {
      color: colors.accent,
      fontSize: 22,
      fontWeight: "900",
    },
    statLabel: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "700",
      marginTop: 3,
    },
    section: {
      marginBottom: 22,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 11,
    },
    sectionTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
    },
    sectionCount: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "800",
    },
    listGap: {
      gap: 10,
    },
    card: {
      padding: 15,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    rowBetween: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    cardTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    percentValue: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: "900",
    },
    cardMeta: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 4,
    },
    progressTrack: {
      height: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 10,
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
    },
    priorityHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    priorityTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    priorityBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    priorityBadgeText: {
      color: colors.danger,
      fontSize: 11,
      fontWeight: "800",
    },
    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
      marginTop: 8,
    },
    badgesRowInline: {
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    subjectBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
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
    neutralBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      maxWidth: "100%",
    },
    neutralBadgeText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    bodyText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 8,
    },
    historyTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 8,
    },
    scorePill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    scorePillLow: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    scorePillText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    historyQuestion: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
      lineHeight: 20,
      marginTop: 10,
    },
    historyFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    historyFooterMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    provisionalText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "700",
      marginTop: 4,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
    },
    modalCloseBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    modalScrollContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 40,
    },
    qaLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: 5,
    },
    qaText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    qaDivider: {
      height: 1,
      backgroundColor: colors.cardBorder,
      marginVertical: 12,
    },
  });
