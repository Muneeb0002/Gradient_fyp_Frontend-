import { MaterialCommunityIcons } from "@expo/vector-icons";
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
import SectionHeading from "../../components/shared/SectionHeading";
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

          {/* Top Row: greeting + actions (NO settings icon here anymore) */}
          <View style={styles.topRow}>
            <View>
              <Text style={styles.hello}>Hello,</Text>
              <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
            </View>
            <View style={styles.actions}>
              <NotificationBellButton
                unreadCount={unreadCount}
                onPress={() => router.push("/notifications")}
              />
            </View>
          </View>

          {/* Stats card */}
          <LinearGradient
            colors={[colors.accentGradientStart, colors.accentGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCard}
          >
            <View style={styles.statInner}>
              <View style={styles.statIcon}>
                <MaterialCommunityIcons name="chart-box-outline" size={26} color={colors.accent} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.statLabel}>Total questions asked</Text>

                {/* ⬇️ YAHA DATA DYNAMIC HO GAYA ⬇️ */}
                <Text style={styles.statNum}>
                  {isLoading ? (
                    "..."
                  ) : isError ? (
                    "0"
                  ) : (
                    count?.count ?? 0
                  )}
                </Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeTxt}>This week</Text>
              </View>
            </View>
          </LinearGradient>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/quizzes")}
            style={styles.quizCenterCard}
          >
            <View style={styles.quizCenterIcon}>
              <MaterialCommunityIcons
                name="clipboard-list-outline"
                size={25}
                color={colors.accent}
              />
            </View>
            <View style={styles.quizCenterCopy}>
              <Text style={styles.quizCenterTitle}>Quiz center</Text>
              <Text style={styles.quizCenterSubtitle}>Practise with subject quizzes</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={23}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/issues")}
            style={styles.quizCenterCard}
          >
            <View style={styles.quizCenterIcon}>
              <MaterialCommunityIcons
                name="lifebuoy"
                size={25}
                color={colors.accent}
              />
            </View>
            <View style={styles.quizCenterCopy}>
              <Text style={styles.quizCenterTitle}>Support & issues</Text>
              <Text style={styles.quizCenterSubtitle}>Report and track an issue</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={23}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <SectionHeading title="Your subjects" icon="view-grid-outline" />
          <View style={styles.subjectGrid}>
            <SubjectCard title="Mathematics" icon="calculator-variant" onPress={() => router.push("/maths")} />
            <SubjectCard title="History" icon="book-open-page-variant" onPress={() => router.push("/history")} />
            <SubjectCard title="Geography" icon="earth" onPress={() => router.push("/geography")} />
            <SubjectCard title="Economics" icon="chart-line" onPress={() => router.push("/economics")} />
          </View>

          {/* Recent Activity */}
          <SectionHeading
            title="Chats"
            icon="history"
            style={{ marginTop: 22 }}
            onViewAll={() => router.push("/activity")}
          />
          <RecentActivityHome />

          {/* Replay Intro Tour */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/onboarding")}
            style={{ marginTop: 20 }}
          >
            <View style={styles.tourBtn}>
              <View style={styles.tourBtnInner}>
                <MaterialCommunityIcons name="play-circle-outline" size={22} color={colors.accent} />
                <Text style={styles.tourBtnText}>Replay intro tour</Text>
              </View>
            </View>
          </TouchableOpacity>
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
      marginBottom: 22,
      paddingTop: 8,
    },
    hello: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
    name: { color: colors.accent, fontWeight: "800", fontSize: 22, marginTop: 2, maxWidth: 200 },
    actions: { flexDirection: "row", gap: 8 },
    statCard: {
      borderRadius: 22,
      padding: 2,
      marginBottom: 24,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.16,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
    statInner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 16,
    },
    statIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statLabel: { color: colors.textSecondary, fontSize: 13 },
    statNum: { color: colors.textPrimary, fontSize: 32, fontWeight: "800", marginTop: 4 },
    statBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginLeft: 10,
    },
    statBadgeTxt: { color: colors.textMuted, fontSize: 11, fontWeight: "700" },
    quizCenterCard: {
      flexDirection: "row",
      alignItems: "center",
      padding: 14,
      marginBottom: 22,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    quizCenterIcon: {
      width: 46,
      height: 46,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 14,
      backgroundColor: colors.accentSoft,
    },
    quizCenterCopy: {
      flex: 1,
      marginLeft: 12,
    },
    quizCenterTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    quizCenterSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },
    subjectGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
    tourBtn: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      backgroundColor: colors.surfaceAlt,
      overflow: "hidden",
    },
    tourBtnInner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    tourBtnText: { marginLeft: 10, color: colors.accent, fontSize: 15, fontWeight: "700" },
  });
