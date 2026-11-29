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
  View,
} from "react-native";
import Colors from "../../constants/Colors";
import Typography from "../../constants/Typography";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "../../src/hooks/useNotifications";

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
      <Pressable
        onPress={() => handlePressItem(item)}
        style={({ pressed }) => [
          styles.itemCard,
          unread ? styles.itemCardUnread : styles.itemCardRead,
          pressed && { opacity: 0.9 },
        ]}
      >
        <View style={[styles.itemIconBox, unread && styles.itemIconBoxUnread]}>
          <MaterialCommunityIcons
            name={isBroadcast ? "bullhorn-outline" : "bell-ring-outline"}
            size={20}
            color={unread ? Colors.accent : Colors.textMuted}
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
              <ActivityIndicator size="small" color={Colors.accent} />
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
      </Pressable>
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

              <Pressable
                onPress={onClose}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.closeBtn,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name="close" size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            {unreadCount > 0 ? (
              <View style={styles.actionBar}>
                <Pressable
                  onPress={() => markAllRead()}
                  disabled={isMarkingAll}
                  style={({ pressed }) => [
                    styles.markAllBtn,
                    pressed && !isMarkingAll && { opacity: 0.85 },
                  ]}
                >
                  {isMarkingAll ? (
                    <ActivityIndicator size="small" color={Colors.accent} />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="check-all"
                        size={16}
                        color={Colors.accent}
                      />
                      <Text style={styles.markAllText}>Mark all as read</Text>
                    </>
                  )}
                </Pressable>
              </View>
            ) : null}

            {isLoading && notifications.length === 0 ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={Colors.accent} />
                <Text style={styles.stateText}>Loading notifications...</Text>
              </View>
            ) : isError && notifications.length === 0 ? (
              <View style={styles.stateBox}>
                <MaterialCommunityIcons
                  name="wifi-off"
                  size={34}
                  color={Colors.textMuted}
                />
                <Text style={styles.stateText}>
                  Could not load notifications right now.
                </Text>
                <Pressable
                  onPress={() => void refetch()}
                  style={({ pressed }) => [
                    styles.retryBtn,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.retryBtnText}>Retry</Text>
                </Pressable>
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
                    tintColor={Colors.accent}
                  />
                }
                ListEmptyComponent={
                  <View style={styles.stateBox}>
                    <MaterialCommunityIcons
                      name="bell-sleep-outline"
                      size={36}
                      color={Colors.textMuted}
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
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
    backgroundColor: Colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 18,
    paddingBottom: 18,
    maxHeight: "80%",
    overflow: "hidden",
  },
  accentBar: {
    height: 3,
    backgroundColor: Colors.accent,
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
    color: Colors.white,
    fontSize: 19,
    fontWeight: "800",
  },
  unreadPill: {
    backgroundColor: "rgba(79,209,197,0.16)",
    borderWidth: 1,
    borderColor: "rgba(79,209,197,0.35)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  unreadPillText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: "800",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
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
    backgroundColor: "rgba(79,209,197,0.12)",
    borderWidth: 1,
    borderColor: "rgba(79,209,197,0.28)",
  },
  markAllText: {
    color: Colors.accent,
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
    backgroundColor: "rgba(79,209,197,0.08)",
    borderColor: "rgba(79,209,197,0.32)",
  },
  itemCardRead: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.cardBorder,
  },
  itemIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  itemIconBoxUnread: {
    borderColor: "rgba(79,209,197,0.35)",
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
    color: Colors.textSecondary,
    ...Typography.cardTitle,
    fontSize: 14,
    flex: 1,
  },
  itemTitleUnread: {
    color: Colors.white,
    fontWeight: "800",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  itemBody: {
    color: Colors.textSecondary,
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
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "600",
  },
  unreadTag: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: "700",
  },
  readTag: {
    color: Colors.textMuted,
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
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  retryBtnText: {
    color: Colors.white,
    fontWeight: "800",
    fontSize: 13,
  },
});

