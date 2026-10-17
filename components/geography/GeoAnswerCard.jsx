import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/Colors";

export default function GeoAnswerCard({ queryType, answer }) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons
              name="book-education-outline"
              size={18}
              color={Colors.accent}
            />
          </View>
          <Text style={styles.heading}>Examiner Style Answer</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>O-Level Syllabus</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {answer ? (
        answer.split("\n").map((line, index) => {
          const trimmed = line.trim();
          if (!trimmed) return <View key={index} style={{ height: 6 }} />;

          // Detect markdown headers starting with # (e.g. ## or ###)
          const headingMatch = trimmed.match(/^(#+)\s*(.*)$/);
          // Detect numbered sections like [1] Curriculum Context or 1. Topic
          const sectionMatch = trimmed.match(/^\[?(\d+)\]?[\s.:-]+(.*)$/);

          if (headingMatch) {
            const cleanHeading = headingMatch[2].replace(/\*\*/g, "").trim();
            if (cleanHeading) {
              return (
                <View key={index} style={styles.headingBlock}>
                  <Text style={styles.themedHeading}>{cleanHeading}</Text>
                </View>
              );
            }
          }

          if (sectionMatch && sectionMatch[2].length > 0) {
            const num = sectionMatch[1];
            const title = sectionMatch[2].replace(/\*\*/g, "").trim();
            return (
              <View key={index} style={styles.sectionHeaderRow}>
                <View style={styles.sectionPill}>
                  <Text style={styles.sectionPillNum}>{num}</Text>
                </View>
                <Text style={styles.sectionTitle}>{title}</Text>
              </View>
            );
          }

          // Bullet points
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            const bulletText = trimmed.substring(2).replace(/\*\*/g, "").trim();
            return (
              <View key={index} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{bulletText}</Text>
              </View>
            );
          }

          const cleanText = trimmed.replace(/\*\*/g, "");
          return (
            <Text key={index} style={styles.answerText}>
              {cleanText}
            </Text>
          );
        })
      ) : (
        <Text style={styles.empty}>No analysis available.</Text>
      )}

      <View style={styles.footerRow}>
        <MaterialCommunityIcons
          name="shield-check-outline"
          size={13}
          color={Colors.accent}
          style={{ marginRight: 6 }}
        />
        <Text style={styles.footer}>
          Cambridge O-Level Assessment • AI GIS Curriculum Engine
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(79, 209, 197, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  heading: {
    color: Colors.white,
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.2,
  },
  badge: {
    backgroundColor: "rgba(79, 209, 197, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(79, 209, 197, 0.3)",
  },
  badgeText: {
    color: Colors.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginBottom: 14,
    opacity: 0.7,
  },
  headingBlock: {
    marginTop: 10,
    marginBottom: 6,
  },
  themedHeading: {
    color: Colors.accent,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 6,
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  sectionPill: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  sectionPillNum: {
    color: Colors.backgroundStart,
    fontSize: 11,
    fontWeight: "900",
  },
  sectionTitle: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
    paddingLeft: 4,
  },
  bulletDot: {
    color: Colors.accent,
    fontSize: 16,
    lineHeight: 22,
    marginRight: 8,
  },
  bulletText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  answerText: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 23,
    marginBottom: 8,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    paddingVertical: 10,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
  footer: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "500",
  },
});