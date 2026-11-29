import { StyleSheet, Text, View } from "react-native";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemedStyles } from "../../src/store/useThemeStore";

export default function MathStepsView({ response }) {
  const styles = useThemedStyles(makeStyles);
  const steps = response?.steps ?? [];
  const finalAnswer = response?.final_answer;
  const markCommentary = response?.mark_commentary;

  return (
    <View style={styles.wrap}>
      {steps.map((step, idx) => (
        <View key={`step-${idx}`} style={styles.stepRow}>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>{step.step_number ?? idx + 1}</Text>
          </View>
          <View style={styles.stepBody}>
            {step.description ? (
              <Text style={styles.stepDesc}>
                {sanitizeDisplayText(step.description)}
              </Text>
            ) : null}
            {step.expression ? (
              <View style={styles.exprBox}>
                <Text style={styles.exprText}>{step.expression}</Text>
              </View>
            ) : null}
          </View>
        </View>
      ))}

      {finalAnswer ? (
        <View style={styles.finalBox}>
          <Text style={styles.finalLabel}>FINAL ANSWER</Text>
          <Text style={styles.finalText}>{finalAnswer}</Text>
        </View>
      ) : null}

      {markCommentary ? (
        <View style={styles.markBox}>
          <Text style={styles.markLabel}>EXAMINER MARKING</Text>
          <Text style={styles.markText}>
            {sanitizeDisplayText(markCommentary)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: {
      marginBottom: 10,
      gap: 10,
    },
    stepRow: {
      flexDirection: "row",
      gap: 10,
    },
    stepBadge: {
      width: 24,
      height: 24,
      borderRadius: 8,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 2,
    },
    stepBadgeText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "800",
    },
    stepBody: {
      flex: 1,
      gap: 6,
    },
    stepDesc: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 22,
    },
    exprBox: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    exprText: {
      color: colors.accent,
      fontSize: 14,
      fontFamily: "monospace",
    },
    finalBox: {
      marginTop: 2,
      backgroundColor: colors.accentSoft,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    finalLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    finalText: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
    },
    markBox: {
      paddingHorizontal: 2,
    },
    markLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    markText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
    },
  });
