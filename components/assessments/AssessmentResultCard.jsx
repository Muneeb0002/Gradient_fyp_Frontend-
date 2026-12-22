import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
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

  return (
    <View style={styles.container}>
      {/* Score Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.badgesRow}>
          {subjectLabel ? (
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeText}>{subjectLabel}</Text>
            </View>
          ) : null}
          {assessment.topic_tag ? (
            <View style={styles.neutralBadge}>
              <Text style={styles.neutralBadgeText} numberOfLines={1}>
                {assessment.topic_tag}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.scoreRow}>
          <View>
            <Text style={styles.scoreCaption}>Marks awarded</Text>
            <View style={styles.scoreValueRow}>
              <Text
                style={[
                  styles.scoreValue,
                  isLowScore && { color: colors.danger },
                ]}
              >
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
              isLowScore && styles.percentCircleLow,
            ]}
          >
            <Text
              style={[
                styles.percentText,
                isLowScore && { color: colors.danger },
              ]}
            >
              {assessment.percentage}%
            </Text>
          </View>
        </View>

        <View style={styles.statusPillsRow}>
          {assessment.provisional ? (
            <View style={styles.provisionalPill}>
              <MaterialCommunityIcons
                name="information-outline"
                size={14}
                color={colors.accent}
              />
              <Text style={styles.provisionalPillText}>Provisional</Text>
            </View>
          ) : null}
          {confidenceLabel ? (
            <View style={styles.neutralBadge}>
              <Text style={styles.neutralBadgeText}>
                Confidence: {confidenceLabel}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Overall Feedback */}
      {assessment.overall_feedback ? (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="message-text-outline"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.cardTitle}>Overall feedback</Text>
          </View>
          <Text style={styles.bodyText}>{assessment.overall_feedback}</Text>
        </View>
      ) : null}

      {/* Criteria Breakdown */}
      {assessment.criteria.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Criteria breakdown</Text>
          <View style={styles.criteriaList}>
            {assessment.criteria.map((item, index) => (
              <View
                key={`${item.criterion || "criterion"}-${index}`}
                style={styles.card}
              >
                <View style={styles.criterionHeader}>
                  <Text style={styles.criterionTitle}>
                    {item.criterion || `Criterion ${index + 1}`}
                  </Text>
                  <View style={styles.criterionMarkPill}>
                    <Text style={styles.criterionMarkText}>
                      {item.marks_awarded} / {item.marks_available}
                    </Text>
                  </View>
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
            ))}
          </View>
        </View>
      ) : null}

      {/* Strengths */}
      {assessment.strengths.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="check-circle-outline"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.cardTitle}>Strengths</Text>
          </View>
          <View style={styles.bulletList}>
            {assessment.strengths.map((point, index) => (
              <View key={`strength-${index}`} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{point}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Improvements */}
      {assessment.improvements.length > 0 ? (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="lightbulb-outline"
              size={18}
              color={colors.danger}
            />
            <Text style={styles.cardTitle}>Areas to improve</Text>
          </View>
          <View style={styles.bulletList}>
            {assessment.improvements.map((point, index) => (
              <View key={`improve-${index}`} style={styles.bulletRow}>
                <View style={[styles.bulletDot, styles.bulletDotDanger]} />
                <Text style={styles.bulletText}>{point}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Action Buttons */}
      {onEditAndRetry || onNewAssessment ? (
        <View style={styles.actionsRow}>
          {onEditAndRetry ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onEditAndRetry}
              style={styles.secondaryButton}
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={18}
                color={colors.textPrimary}
              />
              <Text style={styles.secondaryButtonText}>Edit & re-evaluate</Text>
            </TouchableOpacity>
          ) : null}
          {onNewAssessment ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onNewAssessment}
              style={styles.primaryButton}
            >
              <MaterialCommunityIcons
                name="plus-circle-outline"
                size={18}
                color={colors.buttonText}
              />
              <Text style={styles.primaryButtonText}>New assessment</Text>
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
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    badgesRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 14,
    },
    metaBadge: {
      paddingHorizontal: 11,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    metaBadgeText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    neutralBadge: {
      paddingHorizontal: 11,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      maxWidth: "100%",
    },
    neutralBadgeText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
    },
    scoreRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    scoreCaption: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
    },
    scoreValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      marginTop: 2,
    },
    scoreValue: {
      color: colors.accent,
      fontSize: 38,
      fontWeight: "900",
    },
    scoreDivider: {
      color: colors.textSecondary,
      fontSize: 20,
      fontWeight: "700",
    },
    percentCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 2,
      borderColor: colors.accentBorder,
    },
    percentCircleLow: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    percentText: {
      color: colors.accent,
      fontSize: 16,
      fontWeight: "900",
    },
    statusPillsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 8,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    provisionalPill: {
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
    provisionalPillText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    card: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 10,
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    bodyText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    sectionBlock: {
      gap: 10,
    },
    sectionHeading: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "800",
      marginTop: 2,
    },
    criteriaList: {
      gap: 10,
    },
    criterionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 10,
    },
    criterionTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    criterionMarkPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    criterionMarkText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "800",
    },
    evidenceBox: {
      padding: 11,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      marginBottom: 10,
    },
    evidenceLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginBottom: 4,
    },
    evidenceText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      lineHeight: 18,
    },
    bulletList: {
      gap: 9,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },
    bulletDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.accent,
      marginTop: 6,
    },
    bulletDotDanger: {
      backgroundColor: colors.danger,
    },
    bulletText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    actionsRow: {
      gap: 10,
      marginTop: 6,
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
      fontWeight: "800",
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
  });
