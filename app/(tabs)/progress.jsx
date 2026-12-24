import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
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

const SUBJECT_ICONS = {
  history: "book-open-page-variant",
  geography: "earth",
  economics: "chart-line",
  islamiat: "star-crescent",
  physics: "atom",
  math: "calculator-variant",
};

function getSubjectIcon(subject) {
  const key = String(subject ?? "").trim().toLowerCase();
  return SUBJECT_ICONS[key] || "book-outline";
}

const HIDDEN_SUMMARY_SUBJECTS = new Set(["islamiat", "physics"]);

export default function ProgressScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  const progressQuery = useAssessmentProgress(selectedSubject);
  const historyQuery = useAssessmentHistory(selectedSubject);
  const { refetch: refetchProgress } = progressQuery;
  const { refetch: refetchHistory } = historyQuery;

  useFocusEffect(
    useCallback(() => {
      void refetchProgress();
      void refetchHistory();
    }, [refetchProgress, refetchHistory])
  );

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

  const subjectSummaries = useMemo(() => {
    const activeFilter = selectedSubject.trim().toLowerCase();
    const historyBySubject = new Map();

    for (const item of assessments) {
      const rawSubject = String(item?.subject ?? "").trim();
      const key = rawSubject.toLowerCase();
      if (!key || HIDDEN_SUMMARY_SUBJECTS.has(key)) continue;
      if (activeFilter && key !== activeFilter) continue;

      const existing = historyBySubject.get(key) ?? {
        subject: rawSubject,
        count: 0,
        marks_awarded: 0,
        marks_available: 0,
        percentageSum: 0,
      };
      existing.count += 1;
      existing.marks_awarded += Number(item?.marks_awarded ?? 0);
      existing.marks_available += Number(item?.marks_available ?? 0);
      existing.percentageSum += Number(item?.percentage ?? 0);
      historyBySubject.set(key, existing);
    }

    const getHistoryStats = (entry) => ({
      subject: entry.subject,
      count: entry.count,
      marks_awarded: entry.marks_available > 0 ? entry.marks_awarded : null,
      marks_available: entry.marks_available > 0 ? entry.marks_available : null,
      average_percentage:
        entry.marks_available > 0
          ? Math.round((entry.marks_awarded / entry.marks_available) * 100)
          : entry.count > 0
            ? Math.round(entry.percentageSum / entry.count)
            : null,
    });

    const merged = [];
    const seen = new Set();

    for (const item of progress?.subject_summaries ?? []) {
      const key = String(item?.subject ?? "").trim().toLowerCase();
      if (!key || HIDDEN_SUMMARY_SUBJECTS.has(key)) continue;
      if (activeFilter && key !== activeFilter) continue;

      seen.add(key);
      const historyEntry = historyBySubject.get(key);
      const historyStats = historyEntry ? getHistoryStats(historyEntry) : null;
      const apiCount = Number(item?.count ?? 0);
      const useHistoryMarks =
        historyStats &&
        historyStats.marks_available > 0 &&
        (item?.marks_available === null ||
          item?.marks_available === undefined ||
          item.marks_available === 0);

      merged.push({
        ...item,
        count: historyStats ? Math.max(apiCount, historyStats.count) : apiCount,
        marks_awarded: useHistoryMarks
          ? historyStats.marks_awarded
          : item?.marks_awarded ?? null,
        marks_available: useHistoryMarks
          ? historyStats.marks_available
          : item?.marks_available ?? null,
        average_percentage:
          item?.average_percentage !== null &&
          item?.average_percentage !== undefined &&
          !(apiCount === 0 && historyStats && historyStats.count > 0)
            ? item.average_percentage
            : historyStats?.average_percentage ?? null,
      });
    }

    for (const [key, entry] of historyBySubject.entries()) {
      if (seen.has(key)) continue;
      merged.push(getHistoryStats(entry));
    }

    return merged;
  }, [progress?.subject_summaries, assessments, selectedSubject]);

  const practicePriorities = progress?.practice_priorities ?? [];
  const skillProgress = progress?.skill_progress ?? [];

  const subjectsCount = useMemo(() => {
    const activeFromSummaries = subjectSummaries.filter(
      (item) => Number(item?.count ?? 0) > 0
    ).length;
    if (activeFromSummaries > 0) {
      return activeFromSummaries;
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

  const isAvgLow = averagePercentage !== null && averagePercentage < 50;
  const modalMetaLine = selectedAssessment
    ? [
        formatLabel(selectedAssessment.subject),
        formatDate(selectedAssessment.created_at),
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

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
                Assessment analytics & history
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/assessments")}
              style={styles.evaluateBtn}
            >
              <MaterialCommunityIcons
                name="file-check-outline"
                size={16}
                color={colors.buttonText}
              />
              <Text style={styles.evaluateBtnText}>Evaluate</Text>
            </TouchableOpacity>
          </View>

          {/* Subject Filter Bar */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => setSelectedSubject("")}
              style={[
                styles.filterTab,
                !selectedSubject && styles.filterTabSelected,
              ]}
            >
              <Text
                style={[
                  styles.filterTabText,
                  !selectedSubject && styles.filterTabTextSelected,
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
                  activeOpacity={0.78}
                  onPress={() =>
                    setSelectedSubject((prev) =>
                      prev === item.value ? "" : item.value
                    )
                  }
                  style={[
                    styles.filterTab,
                    selected && styles.filterTabSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      selected && styles.filterTabTextSelected,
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
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.stateTitle}>Loading progress</Text>
              <Text style={styles.stateText}>
                Fetching your assessment history and scores...
              </Text>
            </View>
          ) : bothFailed ? (
            /* Both Queries Failed */
            <View style={styles.stateCard}>
              <View style={[styles.stateIconBox, styles.stateIconDanger]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={28}
                  color={colors.danger}
                />
              </View>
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
              <View style={[styles.stateIconBox, styles.stateIconAccent]}>
                <MaterialCommunityIcons
                  name="chart-timeline"
                  size={28}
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
                  activeOpacity={0.82}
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
                  size={17}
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
                    size={17}
                    color={colors.danger}
                  />
                  <Text style={styles.warningBannerText}>
                    {progressQuery.isError
                      ? "Could not refresh summary stats. Showing available history."
                      : "Could not refresh assessment history. Showing summary stats."}
                  </Text>
                </View>
              ) : null}

              {/* Unified Hero Performance Overview Card */}
              <View style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <View style={styles.heroMainCopy}>
                    <Text style={styles.heroKicker}>
                      {selectedSubject
                        ? `${formatLabel(selectedSubject)} overview`
                        : "Overall performance"}
                    </Text>
                    <Text
                      style={[
                        styles.heroValue,
                        isAvgLow && { color: colors.danger },
                      ]}
                    >
                      {averagePercentage !== null
                        ? `${averagePercentage}%`
                        : "—"}
                    </Text>
                    <Text style={styles.heroSub}>
                      Average across evaluated answers
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.heroIconBox,
                      isAvgLow && styles.heroIconBoxLow,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="chart-line"
                      size={24}
                      color={isAvgLow ? colors.danger : colors.accent}
                    />
                  </View>
                </View>

                {averagePercentage !== null ? (
                  <View style={styles.heroBarTrack}>
                    <View
                      style={[
                        styles.heroBarFill,
                        {
                          width: `${averagePercentage}%`,
                          backgroundColor: isAvgLow
                            ? colors.danger
                            : colors.accent,
                        },
                      ]}
                    />
                  </View>
                ) : null}

                <View style={styles.heroMetricsStrip}>
                  <View style={styles.heroMetricItem}>
                    <Text style={styles.heroMetricValue}>
                      {totalAssessments}
                    </Text>
                    <Text style={styles.heroMetricLabel}>Assessments</Text>
                  </View>
                  <View style={styles.heroMetricDivider} />
                  <View style={styles.heroMetricItem}>
                    <Text style={styles.heroMetricValue}>{subjectsCount}</Text>
                    <Text style={styles.heroMetricLabel}>
                      {subjectsCount === 1 ? "Subject" : "Subjects"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Subject Summaries (2-Column Grid Cards) */}
              {subjectSummaries.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionKicker}>Subject summaries</Text>
                    <Text style={styles.sectionCount}>
                      {subjectSummaries.length}
                    </Text>
                  </View>
                  <View style={styles.subjectGrid}>
                    {subjectSummaries.map((item, index) => {
                      const pct =
                        item.average_percentage !== null
                          ? clampPercentage(item.average_percentage)
                          : null;
                      const isLow = pct !== null && pct < 50;
                      const isSingle = subjectSummaries.length === 1;
                      const hasMarks =
                        item.marks_awarded !== null &&
                        item.marks_available !== null;

                      return (
                        <View
                          key={`${item.subject}-${index}`}
                          style={[
                            styles.subjectGridCard,
                            isSingle && styles.subjectGridCardFull,
                          ]}
                        >
                          <View style={styles.subjectTileTop}>
                            <View
                              style={[
                                styles.subjectIconBox,
                                isLow
                                  ? styles.subjectIconBoxLow
                                  : styles.subjectIconBoxAccent,
                              ]}
                            >
                              <MaterialCommunityIcons
                                name={getSubjectIcon(item.subject)}
                                size={18}
                                color={isLow ? colors.danger : colors.accent}
                              />
                            </View>
                            <Text
                              style={[
                                styles.subjectTilePercent,
                                isLow && { color: colors.danger },
                              ]}
                            >
                              {pct !== null ? `${pct}%` : "—"}
                            </Text>
                          </View>

                          <View style={styles.subjectTileCopy}>
                            <Text
                              style={styles.subjectTileTitle}
                              numberOfLines={1}
                            >
                              {formatLabel(item.subject)}
                            </Text>
                            <Text style={styles.subjectTileCount}>
                              {item.count}{" "}
                              {item.count === 1 ? "assessment" : "assessments"}
                            </Text>
                            {hasMarks ? (
                              <Text style={styles.subjectTileMarks}>
                                {item.marks_awarded}/{item.marks_available}{" "}
                                marks
                              </Text>
                            ) : null}
                          </View>

                          {pct !== null ? (
                            <View style={styles.slimTrack}>
                              <View
                                style={[
                                  styles.slimFill,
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
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionKicker}>Practice priorities</Text>
                    <Text style={styles.sectionCount}>
                      {practicePriorities.length}
                    </Text>
                  </View>
                  <View style={styles.listGap}>
                    {practicePriorities.map((item, index) => (
                      <View
                        key={`priority-${index}`}
                        style={styles.priorityCard}
                      >
                        <View style={styles.priorityBody}>
                          <View style={styles.priorityHeader}>
                            <Text style={styles.priorityTitle}>
                              {item.title}
                            </Text>
                            {item.priority ? (
                              <View style={styles.priorityBadge}>
                                <Text style={styles.priorityBadgeText}>
                                  {formatLabel(item.priority)}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                          {item.subject || item.average_percentage !== null ? (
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
                                    Avg{" "}
                                    {clampPercentage(item.average_percentage)}%
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                          ) : null}
                          {item.reason ? (
                            <Text style={styles.priorityBodyText}>
                              {item.reason}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {/* Skill Progress (Grouped Hairline Card) */}
              {skillProgress.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionKicker}>Skill progress</Text>
                    <Text style={styles.sectionCount}>
                      {skillProgress.length}
                    </Text>
                  </View>
                  <View style={styles.groupedCard}>
                    {skillProgress.map((item, index) => {
                      const pct =
                        item.average_percentage !== null
                          ? clampPercentage(item.average_percentage)
                          : null;
                      const isLow = pct !== null && pct < 50;
                      const isLast = index === skillProgress.length - 1;

                      return (
                        <View
                          key={`${item.skill}-${index}`}
                          style={[
                            styles.groupedRow,
                            isLast && styles.groupedRowLast,
                          ]}
                        >
                          <View style={styles.rowBetween}>
                            <Text style={styles.groupedTitle}>
                              {formatLabel(item.skill)}
                            </Text>
                            <Text
                              style={[
                                styles.groupedPercent,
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
                            <View style={styles.slimTrack}>
                              <View
                                style={[
                                  styles.slimFill,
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
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionKicker}>Past assessments</Text>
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
                          activeOpacity={0.82}
                          onPress={() => setSelectedAssessment(item)}
                          style={styles.historyCard}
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
                                {item.marks_awarded}/{item.marks_available} ·{" "}
                                {item.percentage}%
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
                                <Text style={styles.footerMetaText}>
                                  {dateLabel}
                                </Text>
                              ) : null}
                              {item.provisional ? (
                                <Text style={styles.provisionalText}>
                                  {dateLabel ? "· " : ""}Provisional
                                </Text>
                              ) : null}
                            </View>
                            <View style={styles.viewReportRow}>
                              <Text style={styles.viewReportText}>
                                View report
                              </Text>
                              <MaterialCommunityIcons
                                name="chevron-right"
                                size={17}
                                color={colors.textMuted}
                              />
                            </View>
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
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle}>Assessment Detail</Text>
                  {modalMetaLine ? (
                    <Text style={styles.modalSubtitle}>{modalMetaLine}</Text>
                  ) : null}
                </View>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedAssessment(null)}
                  style={styles.modalCloseBtn}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={21}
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
                    <View style={styles.qaCard}>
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
      paddingBottom: 112,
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
      minWidth: 0,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 25,
      fontWeight: "800",
      letterSpacing: -0.4,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
    evaluateBtn: {
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      borderRadius: 11,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
        },
        android: { elevation: 2 },
      }),
    },
    evaluateBtnText: {
      color: colors.buttonText,
      fontSize: 13,
      fontWeight: "700",
    },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingBottom: 18,
    },
    filterTab: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    filterTabSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    filterTabText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    filterTabTextSelected: {
      color: colors.buttonText,
      fontWeight: "700",
    },
    stateCard: {
      alignItems: "center",
      paddingVertical: 28,
      paddingHorizontal: 22,
      marginTop: 6,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    stateIconBox: {
      width: 56,
      height: 56,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 14,
    },
    stateIconAccent: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    stateIconDanger: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "700",
      textAlign: "center",
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      textAlign: "center",
      marginTop: 7,
    },
    primaryButton: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 18,
      paddingHorizontal: 22,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 14,
      fontWeight: "700",
    },
    secondaryButton: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 14,
      paddingHorizontal: 18,
      borderRadius: 13,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
    },
    warningBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      padding: 12,
      marginBottom: 14,
      borderRadius: 12,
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
    heroCard: {
      padding: 18,
      marginBottom: 22,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
        },
        android: { elevation: 2 },
      }),
    },
    heroTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    heroMainCopy: {
      flex: 1,
    },
    heroKicker: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    heroValue: {
      color: colors.textPrimary,
      fontSize: 38,
      fontWeight: "800",
      letterSpacing: -0.6,
      marginTop: 4,
      lineHeight: 42,
    },
    heroSub: {
      color: colors.textMuted,
      fontSize: 12.5,
      marginTop: 3,
    },
    heroIconBox: {
      width: 52,
      height: 52,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    heroIconBoxLow: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    heroBarTrack: {
      height: 6,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 16,
    },
    heroBarFill: {
      height: "100%",
      borderRadius: 999,
    },
    heroMetricsStrip: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 16,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    heroMetricItem: {
      flex: 1,
    },
    heroMetricDivider: {
      width: 1,
      height: 30,
      backgroundColor: colors.rowDivider,
      marginHorizontal: 16,
    },
    heroMetricValue: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
    },
    heroMetricLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
      marginTop: 2,
    },
    section: {
      marginBottom: 22,
    },
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 2,
      marginBottom: 10,
    },
    sectionKicker: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    sectionCount: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
    },
    subjectGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 10,
    },
    subjectGridCard: {
      width: "48.5%",
      justifyContent: "space-between",
      padding: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    subjectGridCardFull: {
      width: "100%",
    },
    subjectTileTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginBottom: 12,
    },
    subjectIconBox: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
    },
    subjectIconBoxAccent: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    subjectIconBoxLow: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    subjectTilePercent: {
      color: colors.accent,
      fontSize: 17,
      fontWeight: "800",
    },
    subjectTileCopy: {
      marginBottom: 2,
    },
    subjectTileTitle: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
    },
    subjectTileCount: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 2,
    },
    subjectTileMarks: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
      marginTop: 2,
    },
    groupedCard: {
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 16,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
        },
        android: { elevation: 1 },
      }),
    },
    groupedRow: {
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    groupedRowLast: {
      borderBottomWidth: 0,
    },
    rowBetween: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    groupedTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
    },
    groupedPercent: {
      color: colors.accent,
      fontSize: 15,
      fontWeight: "800",
    },
    cardMeta: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },
    slimTrack: {
      height: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 10,
    },
    slimFill: {
      height: "100%",
      borderRadius: 999,
    },
    listGap: {
      gap: 10,
    },
    priorityCard: {
      borderRadius: 15,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderLeftWidth: 3,
      borderLeftColor: colors.danger,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
        },
        android: { elevation: 1 },
      }),
    },
    priorityBody: {
      padding: 15,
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
      fontSize: 14.5,
      fontWeight: "700",
    },
    priorityBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    priorityBadgeText: {
      color: colors.danger,
      fontSize: 11,
      fontWeight: "700",
    },
    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 9,
    },
    badgesRowInline: {
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    subjectBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    subjectBadgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "700",
    },
    neutralBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      maxWidth: "100%",
    },
    neutralBadgeText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    priorityBodyText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      marginTop: 9,
    },
    historyCard: {
      padding: 15,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    historyTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 8,
    },
    scorePill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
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
      fontWeight: "700",
    },
    historyQuestion: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
      lineHeight: 20,
      marginTop: 11,
    },
    historyFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginTop: 12,
      paddingTop: 11,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    historyFooterMeta: {
      flexDirection: "row",
      alignItems: "center",
      flexShrink: 1,
    },
    footerMetaText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    provisionalText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    viewReportRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    viewReportText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    modalHeaderCopy: {
      flex: 1,
      minWidth: 0,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
    },
    modalSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    modalCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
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
    qaCard: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    qaLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    qaText: {
      color: colors.textPrimary,
      fontSize: 14,
      lineHeight: 20,
    },
    qaDivider: {
      height: 1,
      backgroundColor: colors.rowDivider,
      marginVertical: 13,
    },
  });
