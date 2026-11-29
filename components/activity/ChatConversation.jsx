import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { formatChatDate } from "../../lib/chatHistoryUtils";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import AnswerRenderer from "./AnswerRenderer.js";

function UserBubble({ text, styles }) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userBubble}>
        <Text style={styles.userText}>{text}</Text>
      </View>
    </View>
  );
}

export default function ChatConversation({ chat }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      <Text style={styles.dateLabel}>{formatChatDate(chat.createdAt)}</Text>
      <UserBubble text={sanitizeDisplayText(chat.query)} styles={styles} />

      <View style={styles.assistantRow}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons
            name="robot-outline"
            size={18}
            color={colors.accent}
          />
        </View>
        <View style={styles.assistantBody}>
          <Text style={styles.assistantLabel}>GRADIANT</Text>

          <AnswerRenderer chat={chat} />

          {chat.response?.explanation ? (
            <Text style={styles.assistantText}>
              {sanitizeDisplayText(chat.response.explanation)}
            </Text>
          ) : null}

          {chat.marks != null ? (
            <Text style={styles.marksHint}>
              {chat.marks} marks · examiner style
            </Text>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scroll: {
      paddingBottom: 32,
      paddingTop: 8,
    },
    dateLabel: {
      alignSelf: "center",
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
      marginBottom: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
    },
    userRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginBottom: 20,
    },
    userBubble: {
      maxWidth: "88%",
      backgroundColor: colors.accentSoft,
      borderRadius: 18,
      borderBottomRightRadius: 4,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    userText: {
      color: colors.accent,
      fontSize: 15,
      lineHeight: 22,
      fontWeight: "600",
    },
    assistantRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
      marginBottom: 8,
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 2,
    },
    assistantBody: {
      flex: 1,
      minWidth: 0,
    },
    assistantLabel: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    assistantText: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 24,
      marginBottom: 10,
    },
    marksHint: {
      color: colors.textMuted,
      fontSize: 12,
      fontStyle: "italic",
      marginTop: 4,
    },
  });
