import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Typography from "../../constants/Typography";
import { normalizeWhyOthersWrong } from "../../constants/economicsSampleData";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import SectionCard from "../shared/SectionCard";

function getDifficultyStyle(difficulty, colors) {
  if (difficulty === "Easy") {
    return { bg: colors.accentSoft, color: colors.accent, border: colors.accentBorder };
  }
  if (difficulty === "Hard") {
    return { bg: colors.dangerSoft, color: colors.danger, border: colors.dangerBorder };
  }
  return { bg: "rgba(251, 191, 36, 0.15)", color: "#D97706", border: "rgba(251, 191, 36, 0.4)" };
}

export default function McqResultView({ result }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const wrongList = normalizeWhyOthersWrong(result?.why_others_wrong);
  const diff = getDifficultyStyle(result?.difficulty, colors);

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Correct answer</Text>
        <View style={styles.optionCircle}>
          <Text style={styles.optionLetter}>{result?.correct_option ?? "—"}</Text>
        </View>
        {result?.concept ? (
          <View style={styles.conceptPill}>
            <MaterialCommunityIcons name="lightbulb-on-outline" size={16} color={colors.accent} />
            <Text style={styles.conceptText}>{result.concept}</Text>
          </View>
        ) : null}
        {result?.difficulty ? (
          <View style={[styles.diffPill, { backgroundColor: diff.bg, borderColor: diff.border }]}>
            <Text style={[styles.diffText, { color: diff.color }]}>{result.difficulty}</Text>
          </View>
        ) : null}
      </View>

      <SectionCard label="Explanation" icon="text-box-outline">
        <Text style={styles.body}>{result?.rationale}</Text>
      </SectionCard>

      {wrongList.length > 0 ? (
        <SectionCard label="Why other options are wrong" icon="close-circle-outline" style={styles.gap}>
          {wrongList.map((line, i) => (
            <View key={`wrong-${i}`} style={styles.wrongRow}>
              <View style={styles.wrongDot} />
              <Text style={styles.wrongText}>{line}</Text>
            </View>
          ))}
        </SectionCard>
      ) : null}

      {result?.examiner_tip ? (
        <View style={styles.tipCard}>
          <MaterialCommunityIcons name="school-outline" size={22} color={colors.accent} />
          <View style={styles.tipTextCol}>
            <Text style={styles.tipTitle}>Examiner tip</Text>
            <Text style={styles.tipBody}>{result.examiner_tip}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: { gap: 0 },
    hero: {
      alignItems: "center",
      paddingVertical: 24,
      paddingHorizontal: 16,
      marginBottom: 16,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    heroLabel: {
      color: colors.textMuted,
      ...Typography.sectionLabel,
      textTransform: "uppercase",
      marginBottom: 12,
    },
    optionCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    optionLetter: {
      color: colors.textPrimary,
      fontSize: 32,
      fontWeight: "900",
    },
    conceptPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 16,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    conceptText: {
      color: colors.accent,
      fontWeight: "700",
      fontSize: 13,
    },
    diffPill: {
      marginTop: 10,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: 1,
    },
    diffText: {
      fontSize: 12,
      fontWeight: "800",
    },
    gap: { marginTop: 14 },
    body: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      lineHeight: 22,
    },
    wrongRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    wrongDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.danger,
      marginTop: 8,
      marginRight: 10,
    },
    wrongText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: "500",
    },
    tipCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginTop: 14,
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      gap: 12,
    },
    tipTextCol: { flex: 1 },
    tipTitle: {
      color: colors.accent,
      fontWeight: "800",
      fontSize: 13,
      marginBottom: 6,
    },
    tipBody: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: "500",
    },
  });
