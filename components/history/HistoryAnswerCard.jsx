import { StyleSheet, Text, View } from "react-native";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemedStyles } from "../../src/store/useThemeStore";

export default function HistoryAnswerCard({ marks, mode = "theory", answer }) {
  const styles = useThemedStyles(makeStyles);
  const isImageMode = mode === "image";

  return (
    <View style={styles.card}>
      <Text style={styles.header}>
        {isImageMode ? "Image-based answer" : "Theory-based answer"} ({marks} Marks)
      </Text>

      <View style={{ height: 4 }} />

      {answer ? (
        answer.split("\n").map((line, index) => {
          const headingMatch = line.trim().match(/^(#+)\s*(.*)$/);

          if (headingMatch) {
            const cleanHeading = sanitizeDisplayText(
              headingMatch[2].replace(/\*\*/g, "").trim()
            );
            if (cleanHeading) {
              return (
                <Text key={index} style={styles.heading}>
                  {cleanHeading}
                </Text>
              );
            }
          }

          if (line.trim() === "") return <View key={index} style={{ height: 8 }} />;

          const cleanLine = sanitizeDisplayText(line.replace(/\*\*/g, "").trim());
          if (!cleanLine) return null;

          return (
            <Text key={index} style={styles.bodyLine}>
              {cleanLine}
            </Text>
          );
        })
      ) : (
        <Text style={styles.empty}>No answer available.</Text>
      )}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 16,
      padding: 16,
    },
    header: {
      color: colors.accent,
      fontWeight: "bold",
      marginBottom: 10,
      fontSize: 14,
    },
    heading: {
      color: colors.accent,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 14,
      marginBottom: 8,
    },
    bodyLine: {
      color: colors.textPrimary,
      lineHeight: 24,
      fontSize: 14,
      marginBottom: 4,
    },
    empty: {
      color: colors.textMuted,
      fontStyle: "italic",
    },
  });
