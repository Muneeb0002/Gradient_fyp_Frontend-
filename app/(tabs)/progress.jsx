import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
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
import { getApiErrorMessage } from "../../lib/apiErrors";
import { ASSESSMENT_SUBJECTS } from "../../src/assessments.api.js";
import { useAssessmentHistory } from "../../src/hooks/useAssessments";
import { useMyQuizAttempts } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const ALLOWED_SUBJECTS = new Set(ASSESSMENT_SUBJECTS.map((s) => s.value));
const SUBJECT_LABELS = new Map(
  ASSESSMENT_SUBJECTS.map((s) => [s.value, s.label])
);

function normalizeSubjectKey(value) {
  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "maths" || raw === "mathematics") return "math";
  return raw;
}

function formatLabel(value) {
  if (!value) return "";
  const key = normalizeSubjectKey(value);
  if (SUBJECT_LABELS.has(key)) return SUBJECT_LABELS.get(key);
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

  const attemptsQuery = useMyQuizAttempts({ page: 1, limit: 100 });
  const assessmentHistoryQuery = useAssessmentHistory(selectedSubject);
  const { refetch: refetchAttempts } = attemptsQuery;
  const { refetch: refetchAssessments } = assessmentHistoryQuery;

  useFocusEffect(
    useCallback(() => {
      void refetchAttempts();
      void refetchAssessments();
    }, [refetchAttempts, refetchAssessments])
  );

  const allAttempts = useMemo(() => {
    const rawQuizzes = attemptsQuery.data?.data ?? [];
    const quizItems = rawQuizzes
      .filter((item) => {
        const key = normalizeSubjectKey(item?.subject);
        return !key || ALLOWED_SUBJECTS.has(key);
      })
      .map((item) => ({
        kind: "quiz",
        id: item.attemptId,
        attemptId: item.attemptId,
        subject: item.subject,
        topic: item.topic,
        quizTitle: item.quizTitle || "Untitled quiz",
        obtainedMarks: Number(item.obtainedMarks ?? 0),
        totalMarks: Number(item.totalMarks ?? 0),
        percentage: Number(item.percentage ?? 0),
        passed: Boolean(item.passed),
        submittedAt: item.submittedAt || item.gradedAt,
      }));

    const rawAssessments = assessmentHistoryQuery.data?.assessments ?? [];
    const assessmentItems = rawAssessments
      .filter((item) => {
        const key = normalizeSubjectKey(item?.subject);
        return !key || ALLOWED_SUBJECTS.has(key);
      })
      .map((item, idx) => ({
        kind: "assessment",
        id: item.assessment_id || `assess-${idx}`,
        attemptId: null,
        subject: item.subject,
        topic: item.topic_tag || "Written Assessment",
        quizTitle: item.question_text || "Written Answer Assessment",
        obtainedMarks: Number(item.marks_awarded ?? 0),
        totalMarks: Number(item.marks_available ?? 0),
        percentage: Number(item.percentage ?? 0),
        passed: Number(item.percentage ?? 0) >= 50,
        submittedAt: item.created_at,
      }));

    return [...quizItems, ...assessmentItems].sort((a, b) => {
      const ta = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
      const tb = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
      return tb - ta;
    });
  }, [attemptsQuery.data?.data, assessmentHistoryQuery.data?.assessments]);

  const filteredAttempts = useMemo(() => {
    const activeFilter = normalizeSubjectKey(selectedSubject);
    if (!activeFilter) return allAttempts;
    return allAttempts.filter(
      (item) => normalizeSubjectKey(item?.subject) === activeFilter
    );
  }, [allAttempts, selectedSubject]);

  const isInitialLoading = attemptsQuery.isLoading;
  const isRefreshing = attemptsQuery.isRefetching && !attemptsQuery.isLoading;
  const bothFailed = attemptsQuery.isError && allAttempts.length === 0;
  const partialError = attemptsQuery.isError && allAttempts.length > 0;

  const totalQuizzes = filteredAttempts.length;

  const averagePercentage = useMemo(() => {
    if (filteredAttempts.length === 0) return null;
    const sum = filteredAttempts.reduce(
      (acc, item) => acc + Number(item?.percentage ?? 0),
      0
    );
    return clampPercentage(sum / filteredAttempts.length);
  }, [filteredAttempts]);

  const subjectSummaries = useMemo(() => {
    const bySubject = new Map();

    for (const item of filteredAttempts) {
      const key = normalizeSubjectKey(item?.subject);
      if (!key || !ALLOWED_SUBJECTS.has(key)) continue;

      const existing = bySubject.get(key) ?? {
        subject: key,
        count: 0,
        marks_awarded: 0,
        marks_available: 0,
        percentageSum: 0,
      };
      existing.count += 1;
      existing.marks_awarded += Number(item?.obtainedMarks ?? 0);
      existing.marks_available += Number(item?.totalMarks ?? 0);
      existing.percentageSum += Number(item?.percentage ?? 0);
      bySubject.set(key, existing);
    }

    return Array.from(bySubject.values()).map((entry) => ({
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
    }));
  }, [filteredAttempts]);

  const skillProgress = useMemo(() => {
    const byTopic = new Map();

    for (const item of filteredAttempts) {
      const subjectKey = normalizeSubjectKey(item?.subject);
      const topic = String(item?.topic ?? "").trim() || "General Practice";
      const mapKey = `${subjectKey}::${topic.toLowerCase()}`;

      const existing = byTopic.get(mapKey) ?? {
        skill: topic,
        subject: subjectKey,
        count: 0,
        percentageSum: 0,
      };
      existing.count += 1;
      existing.percentageSum += Number(item?.percentage ?? 0);
      byTopic.set(mapKey, existing);
    }

    return Array.from(byTopic.values()).map((entry) => ({
      skill: entry.skill,
      subject: entry.subject,
      count: entry.count,
      average_percentage: clampPercentage(entry.percentageSum / entry.count),
    }));
  }, [filteredAttempts]);

  const practicePriorities = useMemo(() => {
    return skillProgress
      .filter((item) => item.average_percentage < 60)
      .sort((a, b) => a.average_percentage - b.average_percentage)
      .slice(0, 5)
      .map((item) => ({
        title: item.skill,
        subject: item.subject,
        average_percentage: item.average_percentage,
        priority: item.average_percentage < 40 ? "high" : "medium",
        reason: `${item.count} quiz ${item.count === 1 ? "attempt" : "attempts"} — practice recommended`,
      }));
  }, [skillProgress]);

  const subjectsCount = subjectSummaries.length;

  const isEmpty =
    !isInitialLoading &&
    !bothFailed &&
    filteredAttempts.length === 0;

  const isAvgLow = averagePercentage !== null && averagePercentage < 50;

  const handleRefresh = () => {
    void attemptsQuery.refetch();
    void assessmentHistoryQuery.refetch();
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
                Quiz analytics & history
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/quizzes")}
              style={styles.evaluateBtn}
            >
              <MaterialCommunityIcons
                name="plus-circle-outline"
                size={16}
                color={colors.buttonText}
              />
              <Text style={styles.evaluateBtnText}>New Quiz</Text>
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
                Fetching your quiz history and scores...
              </Text>
            </View>
          ) : bothFailed ? (
            /* Query Failed */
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
                  attemptsQuery.error,
                  "Could not load your quiz progress."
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
                  ? `No ${formatLabel(selectedSubject)} quizzes yet`
                  : "No quiz attempts yet"}
              </Text>
              <Text style={styles.stateText}>
                {selectedSubject
                  ? "Complete a quiz in this course or switch back to All."
                  : "Complete your first quiz to track scores, weak topics, and course growth."}
              </Text>
              {selectedSubject ? (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => setSelectedSubject("")}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>
                    Show all courses
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push("/quizzes")}
                style={styles.primaryButton}
              >
                <MaterialCommunityIcons
                  name="play-circle-outline"
                  size={17}
                  color={colors.buttonText}
                />
                <Text style={styles.primaryButtonText}>Start a Quiz</Text>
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
                    Could not refresh latest quiz attempts. Showing cached progress.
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
                      Average across completed quizzes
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
                      {totalQuizzes}
                    </Text>
                    <Text style={styles.heroMetricLabel}>Quizzes</Text>
                  </View>
                  <View style={styles.heroMetricDivider} />
                  <View style={styles.heroMetricItem}>
                    <Text style={styles.heroMetricValue}>{subjectsCount}</Text>
                    <Text style={styles.heroMetricLabel}>
                      {subjectsCount === 1 ? "Course" : "Courses"}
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
                              {item.count === 1 ? "quiz" : "quizzes"}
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
                                  ? `${item.count} ${item.count === 1 ? "quiz" : "quizzes"}`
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

              {/* Past Quizzes History */}
              {filteredAttempts.length > 0 ? (
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionKicker}>Recent quizzes</Text>
                    <Text style={styles.sectionCount}>
                      {filteredAttempts.length}
                    </Text>
                  </View>
                  <View style={styles.listGap}>
                    {filteredAttempts.map((item, index) => {
                      const dateLabel = formatDate(
                        item.submittedAt || item.gradedAt
                      );
                      const isLow = item.percentage < 50;
                      return (
                        <TouchableOpacity
                          key={item.id || `history-${index}`}
                          activeOpacity={item.attemptId ? 0.82 : 1}
                          onPress={() => {
                            if (item.attemptId) {
                              router.push(
                                `/quizzes/attempts/${encodeURIComponent(item.attemptId)}`
                              );
                            }
                          }}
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
                              {item.topic ? (
                                <View style={styles.neutralBadge}>
                                  <Text
                                    style={styles.neutralBadgeText}
                                    numberOfLines={1}
                                  >
                                    {item.topic}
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
                                {item.obtainedMarks}/{item.totalMarks} ·{" "}
                                {clampPercentage(item.percentage)}%
                              </Text>
                            </View>
                          </View>

                          <Text
                            style={styles.historyQuestion}
                            numberOfLines={2}
                          >
                            {item.quizTitle || "Untitled quiz"}
                          </Text>

                          <View style={styles.historyFooter}>
                            <View style={styles.historyFooterMeta}>
                              {dateLabel ? (
                                <Text style={styles.footerMetaText}>
                                  {dateLabel}
                                </Text>
                              ) : null}
                              <Text
                                style={[
                                  styles.provisionalText,
                                  {
                                    color: item.passed
                                      ? colors.accent
                                      : colors.danger,
                                  },
                                ]}
                              >
                                {dateLabel ? "· " : ""}
                                {item.passed ? "Passed" : "Not passed"}
                              </Text>
                            </View>
                            <View style={styles.viewReportRow}>
                              <Text style={styles.viewReportText}>
                                View review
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
