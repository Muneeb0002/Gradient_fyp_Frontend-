import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import {
  chatToSidebarItem,
  getModeMeta,
  normalizeChats,
} from "../../lib/chatHistoryUtils";
import useChatHistory from "../../src/hooks/useChatHistory.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

import AppLoader from "../shared/AppLoader";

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
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const meta = getModeMeta(item.mode);

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.78}
            onPress={() =>
              router.push({
                pathname: "/activity/chat/[chatId]",
                params: { chatId: item.id },
              })
            }
          >
            <View style={[styles.row, !isLast && styles.rowDivider]}>
              <View style={styles.avatar}>
                <MaterialCommunityIcons
                  name={meta.icon}
                  size={22}
                  color={colors.accent}
                />
                <View style={styles.statusDot} />
              </View>

              <View style={styles.textCol}>
                <View style={styles.topLine}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.time}>{item.time}</Text>
                </View>

                <View style={styles.bottomLine}>
                  <Text style={styles.preview} numberOfLines={1}>
                    {item.preview}
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 4,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    emptyCard: {
      borderRadius: 20,
      padding: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      gap: 8,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 14,
      textAlign: "center",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.rowDivider,
    },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },
    statusDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: "#22C55E",
      borderWidth: 2,
      borderColor: colors.surface,
      position: "absolute",
      right: 0,
      bottom: 0,
    },
    textCol: {
      flex: 1,
      marginLeft: 12,
      minWidth: 0,
    },
    topLine: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    title: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
    },
    time: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    bottomLine: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 4,
      gap: 8,
    },
    preview: {
      flex: 1,
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
    },
  });
