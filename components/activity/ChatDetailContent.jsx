import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { formatChatDate, getModeMeta } from "../../lib/chatHistoryUtils";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import HistoryAnswerCard from "../history/HistoryAnswerCard";
import SectionCard from "../shared/SectionCard";

export default function ChatDetailContent({ chat }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const modeMeta = getModeMeta(chat.mode);

  return (
    <>
      <LinearGradient
        colors={[`${modeMeta.color}22`, colors.surface]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <View
            style={[styles.modeBadge, { borderColor: modeMeta.color + "55" }]}
          >
            <MaterialCommunityIcons
              name={modeMeta.icon}
              size={16}
              color={modeMeta.color}
            />
            <Text style={[styles.modeLabel, { color: modeMeta.color }]}>
              {modeMeta.label}
            </Text>
          </View>
          <View style={styles.marksBadge}>
            <Text style={styles.marksLabel}>{chat.marks ?? "—"} marks</Text>
          </View>
        </View>
        <View style={styles.dateRow}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={15}
            color={colors.textMuted}
          />
          <Text style={styles.dateText}>{formatChatDate(chat.createdAt)}</Text>
        </View>
      </LinearGradient>

      <View style={styles.bubbleSection}>
        <Text style={styles.bubbleLabel}>Your question</Text>
        <View style={styles.questionBubble}>
          <Text style={styles.questionText}>
            {sanitizeDisplayText(chat.query)}
          </Text>
        </View>
      </View>

      <View style={{ height: 20 }} />

      <SectionCard label="AI response" icon="robot-outline">
        <View style={styles.answerWrap}>
          <HistoryAnswerCard
            marks={String(chat.marks ?? "")}
            mode={chat.mode === "image" ? "image" : "theory"}
            answer={chat.answer}
          />
        </View>
      </SectionCard>
    </>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    hero: {
      borderRadius: 20,
      padding: 18,
      marginBottom: 22,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    heroTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    modeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      borderWidth: 1,
      backgroundColor: colors.surfaceAlt,
    },
    modeLabel: { fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
    marksBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    marksLabel: { color: colors.textPrimary, fontSize: 12, fontWeight: "800" },
    dateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 14,
    },
    dateText: { color: colors.textMuted, fontSize: 13, fontWeight: "600" },
    bubbleSection: { marginBottom: 4 },
    bubbleLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 8,
      marginLeft: 4,
    },
    questionBubble: {
      alignSelf: "flex-end",
      maxWidth: "100%",
      backgroundColor: colors.primary,
      borderRadius: 20,
      borderBottomRightRadius: 6,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.primaryDark,
    },
    questionText: {
      color: colors.buttonText,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: "500",
    },
    answerWrap: { marginTop: -4 },
  });
