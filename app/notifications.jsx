import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    useMarkAllNotificationsRead,
    useMarkNotificationRead,
    useNotifications,
} from "../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

function formatRelativeTime(isoDate) {
  if (!isoDate) return "";
  const timeMs = new Date(isoDate).getTime();
  if (Number.isNaN(timeMs)) return "";

  const diffSec = Math.max(0, Math.floor((Date.now() - timeMs) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;
  return new Date(timeMs).toLocaleDateString();
}

function groupNotificationsByDate(list) {
  if (!Array.isArray(list) || list.length === 0) return [];

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const weekAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;

  const today = [];
  const thisWeek = [];
  const earlier = [];

  for (const item of list) {
    const timeMs = item?.createdAt ? new Date(item.createdAt).getTime() : NaN;
    if (!Number.isNaN(timeMs) && timeMs >= startOfToday) {
      today.push(item);
    } else if (!Number.isNaN(timeMs) && timeMs >= weekAgo) {
      thisWeek.push(item);
    } else {
      earlier.push(item);
    }
  }

  const sections = [];
  if (today.length > 0) sections.push({ title: "Today", data: today });
  if (thisWeek.length > 0)
    sections.push({ title: "This week", data: thisWeek });
  if (earlier.length > 0) sections.push({ title: "Earlier", data: earlier });
  return sections;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const {
    notifications,
    unreadCount,
    hasJwt,
    isLoading,
    isRefetching,
    isError,
    refetch,
  } = useNotifications();
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } =
    useMarkAllNotificationsRead();
  const [markingId, setMarkingId] = useState(null);

  const sections = useMemo(
    () => groupNotificationsByDate(notifications),
    [notifications]
  );

  useFocusEffect(
    useCallback(() => {
      if (hasJwt) {
        void refetch();
      }
    }, [hasJwt, refetch])
  );

  const handlePressItem = (item) => {
    if (!item?._id || item.isRead || markingId === item._id) return;
    setMarkingId(item._id);
    markRead(item._id, {
      onSettled: () => setMarkingId(null),
    });
  };

  const renderSectionHeader = ({ section }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  const renderItem = ({ item }) => {
    const unread = !item?.isRead;
    const isBroadcast = item?.type === "broadcast";
    const timeLabel = formatRelativeTime(item?.createdAt);
    const bodyText = item?.body ? String(item.body).trim() : "";

    return (
      <TouchableOpacity
        activeOpacity={0.72}
        onPress={() => handlePressItem(item)}
        style={[styles.row, unread && styles.rowUnread]}
      >
        <View
          style={[
            styles.avatar,
            unread ? styles.avatarUnread : styles.avatarRead,
          ]}
        >
          <Ionicons
            name={isBroadcast ? "megaphone-outline" : "notifications-outline"}
            size={18}
            color={unread ? colors.accent : colors.textMuted}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text
              style={[styles.title, unread && styles.titleUnread]}
              numberOfLines={1}
            >
              {item?.title || "Notification"}
            </Text>

            <View style={styles.metaRight}>
              {timeLabel ? (
                <Text style={styles.timeText}>{timeLabel}</Text>
              ) : null}
              {markingId === item?._id ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : unread ? (
                <View style={styles.unreadDot} />
              ) : null}
            </View>
          </View>

          {bodyText ? (
            <Text
              style={[styles.bodyText, !unread && styles.bodyTextRead]}
              numberOfLines={4}
            >
              {bodyText}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backBtn}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={colors.textPrimary}
            />
          </TouchableOpacity>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Notifications
            </Text>
            {unreadCount > 0 ? (
              <Text style={styles.headerSubtitle}>{unreadCount} unread</Text>
            ) : null}
          </View>

          {unreadCount > 0 ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => markAllRead()}
              disabled={isMarkingAll}
              hitSlop={8}
              style={styles.markAllBtn}
            >
              {isMarkingAll ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <Text style={styles.markAllText}>Mark all read</Text>
              )}
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.body}>
          {isLoading && notifications.length === 0 ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.stateSubtitle}>Loading notifications...</Text>
            </View>
          ) : isError && notifications.length === 0 ? (
            <View style={styles.stateBox}>
              <View style={styles.stateIconCircle}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={24}
                  color={colors.textMuted}
                />
              </View>
              <Text style={styles.stateTitle}>
                Couldn&apos;t load notifications
              </Text>
              <Text style={styles.stateSubtitle}>
                Check your connection and try again.
              </Text>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => void refetch()}
                style={styles.retryBtn}
              >
                <Text style={styles.retryBtnText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <SectionList
              sections={sections}
              keyExtractor={(item, index) =>
                item?._id ? String(item._id) : `notif-${index}`
              }
              renderSectionHeader={renderSectionHeader}
              renderItem={renderItem}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              stickySectionHeadersEnabled={false}
              showsVerticalScrollIndicator={false}
              style={styles.list}
              contentContainerStyle={
                sections.length === 0
                  ? styles.emptyListContent
                  : styles.listContent
              }
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={() => void refetch()}
                  tintColor={colors.accent}
                />
              }
              ListEmptyComponent={
                <View style={styles.stateBox}>
                  <View style={styles.stateIconCircle}>
                    <Ionicons
                      name="notifications-off-outline"
                      size={24}
                      color={colors.textMuted}
                    />
                  </View>
                  <Text style={styles.stateTitle}>No notifications yet</Text>
                  <Text style={styles.stateSubtitle}>
                    Announcements and study alerts will show up here.
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.backgroundStart,
    },
    safe: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 14,
      paddingVertical: 10,
      backgroundColor: colors.backgroundStart,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.cardBorder,
    },
    backBtn: {
      width: 38,
      height: 38,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitleWrap: {
      flex: 1,
      marginLeft: 4,
      minWidth: 0,
    },
    headerTitle: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: "700",
      letterSpacing: -0.3,
    },
    headerSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
      marginTop: 1,
    },
    markAllBtn: {
      paddingVertical: 6,
      paddingHorizontal: 6,
    },
    markAllText: {
      color: colors.accent,
      fontSize: 13.5,
      fontWeight: "600",
    },
    body: {
      flex: 1,
    },
    list: {
      flex: 1,
    },
    listContent: {
      paddingBottom: 36,
    },
    emptyListContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      justifyContent: "center",
    },
    sectionHeader: {
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 8,
    },
    sectionHeaderText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 0.4,
      textTransform: "uppercase",
    },
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingHorizontal: 18,
      paddingVertical: 14,
      gap: 12,
      backgroundColor: "transparent",
    },
    rowUnread: {
      backgroundColor: colors.surface,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarUnread: {
      backgroundColor: colors.accentSoft,
    },
    avatarRead: {
      backgroundColor: colors.surfaceAlt,
    },
    content: {
      flex: 1,
      minWidth: 0,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginBottom: 3,
    },
    title: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 14.5,
      fontWeight: "500",
    },
    titleUnread: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
    metaRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexShrink: 0,
    },
    timeText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    bodyText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 19.5,
    },
    bodyTextRead: {
      color: colors.textMuted,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.cardBorder,
      marginLeft: 68,
    },
    stateBox: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 28,
      gap: 10,
    },
    stateIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      textAlign: "center",
    },
    stateSubtitle: {
      color: colors.textMuted,
      fontSize: 13.5,
      textAlign: "center",
      lineHeight: 20,
    },
    retryBtn: {
      marginTop: 6,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    retryBtnText: {
      color: colors.buttonText,
      fontSize: 14,
      fontWeight: "600",
    },
  });
