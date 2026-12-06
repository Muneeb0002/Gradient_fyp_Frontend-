import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../components/shared/AppDecor";
import ScreenHeader from "../components/shared/ScreenHeader";
import Typography from "../constants/Typography";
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
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timeMs).toLocaleDateString();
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

  const renderItem = ({ item }) => {
    const unread = !item?.isRead;
    const isBroadcast = item?.type === "broadcast";
    const timeLabel = formatRelativeTime(item?.createdAt);

    return (
      <TouchableOpacity activeOpacity={0.85} onPress={() => handlePressItem(item)}>
        <View
          style={[
            styles.itemCard,
            unread ? styles.itemCardUnread : styles.itemCardRead,
          ]}
        >
          <View style={[styles.itemIconBox, unread && styles.itemIconBoxUnread]}>
            <MaterialCommunityIcons
              name={isBroadcast ? "bullhorn-outline" : "bell-ring-outline"}
              size={22}
              color={unread ? colors.accent : colors.textMuted}
            />
          </View>

          <View style={styles.itemBodyCol}>
            <View style={styles.itemTopRow}>
              <Text
                style={[styles.itemTitle, unread && styles.itemTitleUnread]}
                numberOfLines={2}
              >
                {item?.title || "Notification"}
              </Text>
              {markingId === item?._id ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : unread ? (
                <View style={styles.unreadDot} />
              ) : null}
            </View>

            <Text style={styles.itemBody} numberOfLines={6}>
              {item?.body || ""}
            </Text>

            <View style={styles.itemMetaRow}>
              {timeLabel ? (
                <Text style={styles.itemTime}>{timeLabel}</Text>
              ) : (
                <View />
              )}
              <Text style={unread ? styles.unreadTag : styles.readTag}>
                {unread ? "Tap to mark read" : "Read"}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const subtitle =
    unreadCount > 0
      ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
      : "Announcements, updates, and alerts";

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={styles.gradient}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.topSection}>
          <ScreenHeader
            onBack={() => router.back()}
            title="Notifications"
            subtitle={subtitle}
            icon="bell-outline"
            compact
          />

          {notifications.length > 0 || unreadCount > 0 ? (
            <View style={styles.actionBar}>
              <View
                style={[
                  styles.statusPill,
                  unreadCount > 0
                    ? styles.statusPillUnread
                    : styles.statusPillRead,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    unreadCount > 0
                      ? styles.statusPillTextUnread
                      : styles.statusPillTextRead,
                  ]}
                >
                  {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                </Text>
              </View>

              {unreadCount > 0 ? (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => markAllRead()}
                  disabled={isMarkingAll}
                >
                  <View style={styles.markAllBtn}>
                    {isMarkingAll ? (
                      <ActivityIndicator size="small" color={colors.accent} />
                    ) : (
                      <>
                        <MaterialCommunityIcons
                          name="check-all"
                          size={16}
                          color={colors.accent}
                        />
                        <Text style={styles.markAllText}>Mark all as read</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={styles.body}>
          {isLoading && notifications.length === 0 ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.stateTitle}>Loading notifications...</Text>
            </View>
          ) : isError && notifications.length === 0 ? (
            <View style={styles.stateBox}>
              <View style={styles.stateIconWrap}>
                <MaterialCommunityIcons
                  name="wifi-off"
                  size={34}
                  color={colors.textMuted}
                />
              </View>
              <Text style={styles.stateTitle}>
                Could not load notifications right now.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => void refetch()}
              >
                <View style={styles.retryBtn}>
                  <Text style={styles.retryBtnText}>Retry</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={notifications}
              keyExtractor={(item, index) =>
                item?._id ? String(item._id) : `notif-${index}`
              }
              renderItem={renderItem}
              style={styles.list}
              contentContainerStyle={
                notifications.length === 0
                  ? styles.emptyListContent
                  : styles.listContent
              }
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={() => void refetch()}
                  tintColor={colors.accent}
                />
              }
              ListEmptyComponent={
                <View style={styles.stateBox}>
                  <View style={styles.stateIconWrap}>
                    <MaterialCommunityIcons
                      name="bell-sleep-outline"
                      size={36}
                      color={colors.textMuted}
                    />
                  </View>
                  <Text style={styles.stateTitle}>No notifications yet</Text>
                  <Text style={styles.stateSubtitle}>
                    Announcements and study alerts will appear here.
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    gradient: {
      flex: 1,
    },
    safe: {
      flex: 1,
    },
    topSection: {
      paddingHorizontal: 20,
      paddingTop: 12,
    },
    actionBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 12,
      marginBottom: 8,
    },
    statusPill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusPillUnread: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    statusPillRead: {
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.cardBorder,
    },
    statusPillText: {
      fontSize: 12,
      fontWeight: "800",
    },
    statusPillTextUnread: {
      color: colors.accent,
    },
    statusPillTextRead: {
      color: colors.textMuted,
    },
    markAllBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    markAllText: {
      color: colors.accent,
      fontSize: 12.5,
      fontWeight: "700",
    },
    body: {
      flex: 1,
    },
    list: {
      flex: 1,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 40,
      gap: 12,
    },
    emptyListContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      justifyContent: "center",
    },
    itemCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      padding: 15,
      borderRadius: 18,
      borderWidth: 1,
      gap: 12,
    },
    itemCardUnread: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    itemCardRead: {
      backgroundColor: colors.surface,
      borderColor: colors.cardBorder,
    },
    itemIconBox: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    itemIconBoxUnread: {
      borderColor: colors.accentBorder,
    },
    itemBodyCol: {
      flex: 1,
      minWidth: 0,
    },
    itemTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 4,
    },
    itemTitle: {
      color: colors.textSecondary,
      ...Typography.cardTitle,
      fontSize: 15,
      flex: 1,
    },
    itemTitleUnread: {
      color: colors.textPrimary,
      fontWeight: "800",
    },
    unreadDot: {
      width: 9,
      height: 9,
      borderRadius: 4.5,
      backgroundColor: colors.accent,
      marginTop: 5,
    },
    itemBody: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      fontSize: 13.5,
      lineHeight: 20,
    },
    itemMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
    },
    itemTime: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "600",
    },
    unreadTag: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "700",
    },
    readTag: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "600",
    },
    stateBox: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 28,
      gap: 12,
    },
    stateIconWrap: {
      width: 68,
      height: 68,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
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
      color: colors.textSecondary,
      fontSize: 14,
      textAlign: "center",
      lineHeight: 20,
    },
    retryBtn: {
      marginTop: 4,
      paddingHorizontal: 22,
      paddingVertical: 11,
      borderRadius: 14,
      backgroundColor: colors.primary,
    },
    retryBtnText: {
      color: colors.buttonText,
      fontWeight: "800",
      fontSize: 14,
    },
  });

