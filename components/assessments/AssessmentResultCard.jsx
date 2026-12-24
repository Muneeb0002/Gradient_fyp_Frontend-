import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function formatLabel(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function AssessmentResultCard({
  assessment,
  onEditAndRetry,
  onNewAssessment,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  if (!assessment) return null;

  const subjectLabel = formatLabel(assessment.subject);
  const confidenceLabel = formatLabel(assessment.confidence);
  const isLowScore = assessment.percentage < 50;
  const clampedPercent = Math.min(100, Math.max(0, Number(assessment.percentage) || 0));
  const toneColor = isLowScore ? colors.danger : colors.accent;

  const metaParts = [];
  if (assessment.provisional) metaParts.push("Provisional");
  if (confidenceLabel) metaParts.push(`Confidence: ${confidenceLabel}`);
  const metaLine = metaParts.join(" · ");

  return (
    <View style={styles.container}>
      {/* Score Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <View style={styles.badgesRow}>
            {subjectLabel ? (
              <View style={styles.subjectPill}>
                <Text style={styles.subjectPillText}>{subjectLabel}</Text>
              </View>
            ) : null}
            {assessment.topic_tag ? (
              <View style={styles.topicPill}>
                <Text style={styles.topicPillText} numberOfLines={1}>
                  {assessment.topic_tag}
                </Text>
              </View>
            ) : null}
          </View>
          {metaLine ? (
            <Text style={styles.metaText} numberOfLines={1}>
              {metaLine}
            </Text>
          ) : null}
        </View>

        <View style={styles.scoreRow}>
          <View style={styles.scoreLeft}>
            <Text style={styles.scoreCaption}>Marks awarded</Text>
            <View style={styles.scoreValueRow}>
              <Text style={[styles.scoreValue, { color: toneColor }]}>
                {assessment.marks_awarded}
              </Text>
              <Text style={styles.scoreDivider}>
                / {assessment.marks_available}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.percentCircle,
              isLowScore ? styles.percentCircleLow : styles.percentCirclePass,
            ]}
          >
            <Text style={[styles.percentText, { color: toneColor }]}>
              {assessment.percentage}%
            </Text>
          </View>
        </View>

        <View style={styles.scoreBarTrack}>
          <View
            style={[
              styles.scoreBarFill,
              { width: `${clampedPercent}%`, backgroundColor: toneColor },
            ]}
          />
        </View>
      </View>

      {/* Examiner Summary (Overall Feedback) */}
      {assessment.overall_feedback ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>Examiner summary</Text>
          <View style={styles.summaryQuoteBlock}>
            <Text style={styles.bodyText}>{assessment.overall_feedback}</Text>
          </View>
        </View>
      ) : null}

      {/* Rubric Breakdown */}
      {assessment.criteria.length > 0 ? (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionKicker}>Rubric breakdown</Text>
            <Text style={styles.sectionCount}>
              {assessment.criteria.length}{" "}
              {assessment.criteria.length === 1 ? "criterion" : "criteria"}
            </Text>
          </View>

          <View style={styles.criteriaList}>
            {assessment.criteria.map((item, index) => {
              const criterionPercent =
                item.marks_available > 0
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        Math.round(
                          (item.marks_awarded / item.marks_available) * 100
                        )
                      )
                    )
                  : 0;
              const isCriterionLow = criterionPercent < 50;

              return (
                <View
                  key={`${item.criterion || "criterion"}-${index}`}
                  style={styles.card}
                >
                  <View style={styles.criterionHeader}>
                    <Text style={styles.criterionTitle}>
                      {item.criterion || `Criterion ${index + 1}`}
                    </Text>
                    <View style={styles.fractionBadge}>
                      <Text style={styles.fractionBadgeText}>
                        {item.marks_awarded} / {item.marks_available}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.criterionBarTrack}>
                    <View
                      style={[
                        styles.criterionBarFill,
                        {
                          width: `${criterionPercent}%`,
                          backgroundColor: isCriterionLow
                            ? colors.danger
                            : colors.accent,
                        },
                      ]}
                    />
                  </View>

                  {item.evidence ? (
                    <View style={styles.evidenceBox}>
                      <Text style={styles.evidenceLabel}>Evidence</Text>
                      <Text style={styles.evidenceText}>{item.evidence}</Text>
                    </View>
                  ) : null}

                  {item.feedback ? (
                    <Text style={styles.bodyText}>{item.feedback}</Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Strengths */}
      {assessment.strengths.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>Strengths</Text>
          <View style={styles.listWrap}>
            {assessment.strengths.map((point, index) => {
              const isLast = index === assessment.strengths.length - 1;
              return (
                <View
                  key={`strength-${index}`}
                  style={[styles.listRow, isLast && styles.listRowLast]}
                >
                  <MaterialCommunityIcons
                    name="check"
                    size={16}
                    color={colors.accent}
                    style={styles.listIcon}
                  />
                  <Text style={styles.listText}>{point}</Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Areas to Improve */}
      {assessment.improvements.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>Areas to improve</Text>
          <View style={styles.listWrap}>
            {assessment.improvements.map((point, index) => {
              const isLast = index === assessment.improvements.length - 1;
              return (
                <View
                  key={`improve-${index}`}
                  style={[styles.listRow, isLast && styles.listRowLast]}
                >
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={16}
                    color={colors.danger}
                    style={styles.listIcon}
                  />
                  <Text style={styles.listText}>{point}</Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Action Buttons */}
      {onEditAndRetry || onNewAssessment ? (
        <View style={styles.actionsWrap}>
          {onNewAssessment ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onNewAssessment}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>New Assessment</Text>
            </TouchableOpacity>
          ) : null}
          {onEditAndRetry ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onEditAndRetry}
              style={styles.secondaryButton}
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={17}
                color={colors.textPrimary}
              />
              <Text style={styles.secondaryButtonText}>Edit & Re-evaluate</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      gap: 14,
    },
    summaryCard: {
      padding: 18,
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
    summaryTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 16,
    },
    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 6,
      flexShrink: 1,
    },
    subjectPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    subjectPillText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "700",
    },
    topicPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      maxWidth: "100%",
    },
    topicPillText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "600",
    },
    metaText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "500",
    },
    scoreRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    scoreLeft: {
      flex: 1,
    },
    scoreCaption: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    scoreValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      marginTop: 2,
    },
    scoreValue: {
      fontSize: 38,
      fontWeight: "800",
      letterSpacing: -0.5,
    },
    scoreDivider: {
      color: colors.textMuted,
      fontSize: 20,
      fontWeight: "600",
    },
    percentCircle: {
      width: 66,
      height: 66,
      borderRadius: 33,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
    },
    percentCirclePass: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accent,
    },
    percentCircleLow: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.danger,
    },
    percentText: {
      fontSize: 16,
      fontWeight: "800",
    },
    scoreBarTrack: {
      height: 6,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 16,
    },
    scoreBarFill: {
      height: "100%",
      borderRadius: 999,
    },
    card: {
      padding: 16,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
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
    kicker: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
      marginBottom: 12,
    },
    summaryQuoteBlock: {
      paddingLeft: 12,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    bodyText: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
    },
    sectionBlock: {
      gap: 10,
    },
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 2,
      marginTop: 4,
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
      fontWeight: "500",
    },
    criteriaList: {
      gap: 10,
    },
    criterionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    criterionTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
    },
    fractionBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    fractionBadgeText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    criterionBarTrack: {
      height: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
      marginTop: 10,
      marginBottom: 12,
    },
    criterionBarFill: {
      height: "100%",
      borderRadius: 999,
    },
    evidenceBox: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderLeftWidth: 3,
      borderLeftColor: colors.cardBorder,
      marginBottom: 10,
    },
    evidenceLabel: {
      color: colors.textMuted,
      fontSize: 10.5,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: 4,
    },
    evidenceText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
    },
    listWrap: {
      gap: 0,
    },
    listRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    listRowLast: {
      borderBottomWidth: 0,
      paddingBottom: 2,
    },
    listIcon: {
      marginTop: 3,
    },
    listText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    actionsWrap: {
      gap: 10,
      marginTop: 6,
    },
    primaryButton: {
      minHeight: 52,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 14,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "700",
      letterSpacing: 0.2,
    },
    secondaryButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    secondaryButtonText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "600",
    },
  });
