import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RecentActivityHome from "../../components/activity/RecentActivityHome";
import NotificationBellButton from "../../components/notifications/NotificationBellButton";
import AppDecor from "../../components/shared/AppDecor";
import SubjectCard from "../../components/shared/SubjectCard";
import ThemedConfirmModal from "../../components/shared/ThemedConfirmModal";
import { getProfile } from "../../lib/storage";
import useChatHistory from "../../src/hooks/useChatHistory";
import useExitOnBack from "../../src/hooks/useExitOnBack";
import { useNotifications } from "../../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function HomeTab() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
  const [displayName, setDisplayName] = useState("Student");
  const [dismissedMsg, setDismissedMsg] = useState(null);
  const showBanner = Boolean(authMessage) && dismissedMsg !== authMessage;
  const { exitVisible, setExitVisible, confirmExit } = useExitOnBack(true);

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const { data: count, isLoading, isError } = useChatHistory();
  const { unreadCount } = useNotifications();

  const questionCount = isLoading ? "..." : isError ? "0" : (count?.count ?? 0);
  const numericCount = !isLoading && !isError ? Number(count?.count ?? 0) : 0;
  const totalChats = Array.isArray(count?.data)
    ? count.data.length
    : Number(count?.count ?? 0);

  useFocusEffect(
    useCallback(() => {
      getProfile().then((p) => {
        if (p?.displayName) setDisplayName(p.displayName);
      });
    }, [])
  );

  useEffect(() => {
    if (!authMessage) return;
    const t = setTimeout(() => setDismissedMsg(authMessage), 2600);
    return () => clearTimeout(t);
  }, [authMessage]);

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <ThemedConfirmModal
        visible={exitVisible}
        title="Exit app?"
        message="Do you want to leave GRADIANT? You will stay signed in until you tap Logout in Settings."
        cancelLabel="Stay"
        confirmLabel="Exit"
        onCancel={() => setExitVisible(false)}
        onConfirm={confirmExit}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Welcome Banner after login */}
          {showBanner ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{authMessage}</Text>
            </View>
          ) : null}

          {/* Top Row: greeting + notification bell */}
          <View style={styles.topRow}>
            <View style={styles.greetingWrap}>
              <Text style={styles.hello}>Hello,</Text>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {displayName}
                </Text>
                <View style={styles.userBadge}>
                  <Ionicons name="person" size={13} color={colors.accent} />
                </View>
              </View>
            </View>
            <View style={styles.actions}>
              <NotificationBellButton
                unreadCount={unreadCount}
                onPress={() => router.push("/notifications")}
                style={styles.bellBtn}
              />
            </View>
          </View>

          {/* Stats card */}
          <View style={styles.statCard}>
            <View style={styles.statTopRow}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons
                  name="chart-box-outline"
                  size={24}
                  color={colors.accent}
                />
              </View>
              <View style={styles.statRightCol}>
                <Text style={styles.statLabel}>Total questions asked</Text>
                <View style={styles.statValueRow}>
                  <Text style={styles.statNum}>{questionCount}</Text>
                  <View style={styles.statBadge}>
                    <Text style={styles.statBadgeTxt}>This week</Text>
                  </View>
                </View>
                <Text style={styles.statCaption}>
                  {numericCount === 0
                    ? "Ask your first question to get started"
                    : "Keep up your study momentum"}
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Action Cards */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/quizzes")}
            style={[styles.actionCard, { marginBottom: 12 }]}
          >
            <View style={styles.actionIconCircle}>
              <MaterialCommunityIcons
                name="clipboard-check-outline"
                size={23}
                color={colors.accent}
              />
            </View>
            <View style={styles.actionCopy}>
              <Text style={styles.actionTitle}>Quiz Center</Text>
              <Text style={styles.actionSubtitle}>Practice with subject quizzes</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/issues")}
            style={[styles.actionCard, { marginBottom: 22 }]}
          >
            <View style={styles.actionIconCircle}>
              <MaterialCommunityIcons
                name="lifebuoy"
                size={23}
                color={colors.accent}
              />
            </View>
            <View style={styles.actionCopy}>
              <Text style={styles.actionTitle}>Support & Issues</Text>
              <Text style={styles.actionSubtitle}>Report and track an issue</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          {/* Your subjects */}
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons
              name="view-grid-outline"
              size={20}
              color={colors.accent}
            />
            <Text style={styles.sectionTitle}>Your subjects</Text>
          </View>
          <View style={styles.subjectGrid}>
            <SubjectCard
              title="Mathematics"
              subtitle="Numerical & Graphs"
              icon="calculator-variant"
              onPress={() => router.push("/maths")}
            />
            <SubjectCard
              title="History"
              subtitle="Theory & Sources"
              icon="book-open-page-variant"
              onPress={() => router.push("/history")}
            />
            <SubjectCard
              title="Geography"
              subtitle="Maps & Theory"
              icon="earth"
              onPress={() => router.push("/geography")}
            />
            <SubjectCard
              title="Economics"
              subtitle="Paper 1 & 2"
              icon="chart-line"
              onPress={() => router.push("/economics")}
            />
          </View>

          {/* Recent Activity / Chats */}
          <View style={[styles.sectionHeader, { marginTop: 14 }]}>
            <MaterialCommunityIcons
              name="message-outline"
              size={20}
              color={colors.accent}
            />
            <Text style={styles.sectionTitle}>Chats</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push("/activity")}
              hitSlop={8}
            >
              <Text style={styles.viewAllText}>
                {totalChats > 0 ? `View all (${totalChats})` : "View all"}
              </Text>
            </TouchableOpacity>
          </View>
          <RecentActivityHome />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 110 },
    banner: {
      marginBottom: 16,
      padding: 14,
      borderRadius: 18,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    bannerText: { color: colors.accent, fontWeight: "800" },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20,
      paddingTop: 6,
    },
    greetingWrap: {
      flex: 1,
      marginRight: 12,
      minWidth: 0,
    },
    hello: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: "500",
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 2,
      gap: 8,
    },
    name: {
      color: colors.textPrimary,
      fontWeight: "800",
      fontSize: 23,
      letterSpacing: -0.3,
      flexShrink: 1,
    },
    userBadge: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    actions: { flexDirection: "row", gap: 8 },
    bellBtn: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.surface,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 8,
        },
        android: { elevation: 3 },
      }),
    },
    statCard: {
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 18,
      marginBottom: 16,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    statTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    statIcon: {
      width: 50,
      height: 50,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statRightCol: {
      flex: 1,
      marginLeft: 14,
    },
    statLabel: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
    },
    statValueRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 4,
    },
    statNum: {
      color: colors.textPrimary,
      fontSize: 34,
      fontWeight: "800",
      lineHeight: 40,
    },
    statBadge: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statBadgeTxt: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "600",
    },
    statCaption: {
      marginTop: 6,
      color: colors.textMuted,
      fontSize: 12.5,
    },
    actionCard: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 20,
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
    actionIconCircle: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
    },
    actionCopy: {
      flex: 1,
      marginLeft: 12,
    },
    actionTitle: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "800",
    },
    actionSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    sectionTitle: {
      marginLeft: 8,
      flex: 1,
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
    },
    viewAllText: {
      color: colors.accent,
      fontSize: 13.5,
      fontWeight: "700",
    },
    subjectGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
  });
