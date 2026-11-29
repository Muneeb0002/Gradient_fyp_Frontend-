import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Typography from "../../constants/Typography";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "../../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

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

export default function NotificationsInboxModal({ visible, onClose }) {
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

  useEffect(() => {
    if (visible && hasJwt) {
      void refetch();
    }
  }, [visible, hasJwt, refetch]);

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
        <View style={[styles.itemCard, unread ? styles.itemCardUnread : styles.itemCardRead]}>
          <View style={[styles.itemIconBox, unread && styles.itemIconBoxUnread]}>
            <MaterialCommunityIcons
              name={isBroadcast ? "bullhorn-outline" : "bell-ring-outline"}
              size={20}
              color={unread ? colors.accent : colors.textMuted}
            />
          </View>

          <View style={styles.itemBodyCol}>
            <View style={styles.itemTopRow}>
              <Text
                style={[styles.itemTitle, unread && styles.itemTitleUnread]}
                numberOfLines={1}
              >
                {item?.title || "Notification"}
              </Text>
              {markingId === item?._id ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : unread ? (
                <View style={styles.unreadDot} />
              ) : null}
            </View>

            <Text style={styles.itemBody} numberOfLines={3}>
              {item?.body || ""}
            </Text>

            <View style={styles.itemMetaRow}>
              {timeLabel ? (
                <Text style={styles.itemTime}>{timeLabel}</Text>
              ) : null}
              <Text style={unread ? styles.unreadTag : styles.readTag}>
                {unread ? "Tap to mark read" : "Read"}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={styles.dismissLayer} onPress={onClose} />
        <View style={styles.center} pointerEvents="box-none">
          <View style={styles.card}>
            <View style={styles.accentBar} />

            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <Text style={styles.modalTitle}>Notifications</Text>
                {unreadCount > 0 ? (
                  <View style={styles.unreadPill}>
                    <Text style={styles.unreadPillText}>
                      {unreadCount} unread
                    </Text>
                  </View>
                ) : null}
              </View>

              <TouchableOpacity activeOpacity={0.8} onPress={onClose} hitSlop={10}>
                <View style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </View>
              </TouchableOpacity>
            </View>

            {unreadCount > 0 ? (
              <View style={styles.actionBar}>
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
              </View>
            ) : null}

            {isLoading && notifications.length === 0 ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={styles.stateText}>Loading notifications...</Text>
              </View>
            ) : isError && notifications.length === 0 ? (
              <View style={styles.stateBox}>
                <MaterialCommunityIcons
                  name="wifi-off"
                  size={34}
                  color={colors.textMuted}
                />
                <Text style={styles.stateText}>
                  Could not load notifications right now.
                </Text>
                <TouchableOpacity activeOpacity={0.85} onPress={() => void refetch()}>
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
                    <MaterialCommunityIcons
                      name="bell-sleep-outline"
                      size={36}
                      color={colors.textMuted}
                    />
                    <Text style={styles.stateText}>No notifications yet.</Text>
                  </View>
                }
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.backdrop,
    },
    dismissLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    center: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "center",
      paddingHorizontal: 18,
      paddingVertical: 36,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 18,
      paddingBottom: 18,
      maxHeight: "80%",
      overflow: "hidden",
    },
    accentBar: {
      height: 3,
      backgroundColor: colors.accent,
      marginHorizontal: -18,
      marginBottom: 14,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flex: 1,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: "800",
    },
    unreadPill: {
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 10,
    },
    unreadPillText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    closeBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    actionBar: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginBottom: 10,
    },
    markAllBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    markAllText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "700",
    },
    list: {
      flexGrow: 0,
    },
    listContent: {
      gap: 10,
      paddingBottom: 4,
    },
    emptyListContent: {
      paddingVertical: 20,
    },
    itemCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      padding: 13,
      borderRadius: 16,
      borderWidth: 1,
      gap: 12,
    },
    itemCardUnread: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    itemCardRead: {
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.cardBorder,
    },
    itemIconBox: {
      width: 38,
      height: 38,
      borderRadius: 12,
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
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginBottom: 4,
    },
    itemTitle: {
      color: colors.textSecondary,
      ...Typography.cardTitle,
      fontSize: 14,
      flex: 1,
    },
    itemTitleUnread: {
      color: colors.textPrimary,
      fontWeight: "800",
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    itemBody: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      lineHeight: 19,
    },
    itemMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 8,
    },
    itemTime: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
    },
    unreadTag: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "700",
    },
    readTag: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
    },
    stateBox: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 32,
      gap: 10,
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 14,
      textAlign: "center",
    },
    retryBtn: {
      marginTop: 4,
      paddingHorizontal: 18,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor: colors.primary,
    },
    retryBtnText: {
      color: colors.buttonText,
      fontWeight: "800",
      fontSize: 13,
    },
  });
