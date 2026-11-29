import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { chatToSidebarItem, normalizeChats } from "../../lib/chatHistoryUtils";
import useChatHistory from "../../src/hooks/useChatHistory.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

import AppLoader from "../shared/AppLoader";
import ChatSidebarRow from "./ChatSidebarRow";

export default function RecentActivityHome() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const { data, isLoading, isError } = useChatHistory();

  const chats = normalizeChats(data);
  const items = chats.slice(0, 3).map(chatToSidebarItem);

  if (isLoading) {
    return (
      <AppLoader
        compact
        title="Loading chats"
        subtitle="Fetching your recent conversations…"
      />
    );
  }

  if (isError || items.length === 0) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={() => router.push("/activity")}>
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="message-text-outline"
            size={26}
            color={colors.textMuted}
          />
          <Text style={styles.emptyText}>
            {isError ? "Tap to open chats" : "No chats yet — ask a question"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.card}>
      {items.map((item, idx) => (
        <ChatSidebarRow
          key={item.id}
          item={item}
          isLast={idx === items.length - 1}
          onPress={() =>
            router.push({
              pathname: "/activity/chat/[chatId]",
              params: { chatId: item.id },
            })
          }
        />
      ))}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingTop: 4,
      paddingBottom: 8,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    emptyCard: {
      borderRadius: 16,
      padding: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      gap: 8,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 14,
      textAlign: "center",
    },
  });
