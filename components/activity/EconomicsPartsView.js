import { StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemedStyles } from "../../src/store/useThemeStore";

export default function EconomicsPartsView({ response }) {
  const styles = useThemedStyles(makeStyles);
  const parts = response?.detected_parts ?? [];

  return (
    <View style={styles.wrap}>
      {response?.section ? (
        <View style={styles.sectionBadge}>
          <Text style={styles.sectionBadgeText}>
            SECTION {response.section}
          </Text>
        </View>
      ) : null}

      {parts.map((part, idx) => (
        <View key={`part-${idx}`} style={styles.partBox}>
          <View style={styles.partHeader}>
            <Text style={styles.partLabel}>{part.part}</Text>
            {part.marks != null ? (
              <Text style={styles.partMarks}>{part.marks} marks</Text>
            ) : null}
          </View>
          {part.question ? (
            <Text style={styles.partQuestion}>
              {sanitizeDisplayText(part.question)}
            </Text>
          ) : null}
          {part.answer ? (
            <Text style={styles.partAnswer}>
              {sanitizeDisplayText(part.answer)}
            </Text>
          ) : null}
          {part.diagram_svg ? (
            <View style={styles.diagramBox}>
              <SvgXml xml={part.diagram_svg} width="100%" height={200} />
            </View>
          ) : null}
        </View>
      ))}

      {response?.examiner_tip ? (
        <View style={styles.tipBox}>
          <Text style={styles.tipLabel}>EXAMINER TIP</Text>
          <Text style={styles.tipText}>
            {sanitizeDisplayText(response.examiner_tip)}
          </Text>
        </View>
      ) : null}

      {Array.isArray(response?.syllabus_links) && response.syllabus_links.length > 0 ? (
        <View style={styles.linksRow}>
          {response.syllabus_links.map((link, idx) => (
            <View key={`link-${idx}`} style={styles.linkChip}>
              <Text style={styles.linkChipText}>{link}</Text>
            </View>
          ))}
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
    sectionBadge: {
      alignSelf: "flex-start",
      backgroundColor: colors.accentSoft,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    sectionBadgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.6,
    },
    partBox: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      gap: 8,
    },
    partHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    partLabel: {
      color: colors.accent,
      fontWeight: "800",
      fontSize: 13,
    },
    partMarks: {
      color: colors.textMuted,
      fontSize: 12,
    },
    partQuestion: {
      color: colors.textSecondary,
      fontSize: 13,
      fontStyle: "italic",
      opacity: 0.9,
      lineHeight: 19,
    },
    partAnswer: {
      color: colors.textPrimary,
      fontSize: 15,
      lineHeight: 22,
    },
    diagramBox: {
      marginTop: 4,
      backgroundColor: "#ffffff",
      borderRadius: 10,
      padding: 8,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    tipBox: {
      paddingHorizontal: 2,
    },
    tipLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    tipText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
    },
    linksRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      paddingHorizontal: 2,
    },
    linkChip: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    linkChipText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
    },
  });
