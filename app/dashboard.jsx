import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RecentActivityHome from "../components/activity/RecentActivityHome";
import NotificationBellButton from "../components/notifications/NotificationBellButton";
import NotificationsInboxModal from "../components/notifications/NotificationsInboxModal";
import AppDecor from "../components/shared/AppDecor";
import SectionHeading from "../components/shared/SectionHeading";
import SubjectCard from "../components/shared/SubjectCard";
import ThemedConfirmModal from "../components/shared/ThemedConfirmModal";
import { clearAuthSession } from "../lib/authSession";
import { getProfile } from "../lib/storage";
import useChatHistory from "../src/hooks/useChatHistory";
import useExitOnBack from "../src/hooks/useExitOnBack";
import { useNotifications } from "../src/hooks/useNotifications";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

export default function Dashboard() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
  const queryClient = useQueryClient();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [displayName, setDisplayName] = useState("Abdullah Rana");
  const [photoUri, setPhotoUri] = useState("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [dismissedMsg, setDismissedMsg] = useState(null);
  const showBanner = Boolean(authMessage) && dismissedMsg !== authMessage;
  const { exitVisible, setExitVisible, confirmExit } = useExitOnBack(true);

  const { data: count, isLoading, isError } = useChatHistory();
  const { unreadCount } = useNotifications();

  const totalCount = isLoading ? "..." : isError ? "0" : count?.count ?? 0;

  useFocusEffect(
    useCallback(() => {
      getProfile().then((p) => {
        if (p.displayName) setDisplayName(p.displayName);
        setPhotoUri(p.photoUri ?? "");
      });
    }, [])
  );

  useEffect(() => {
    if (!authMessage) return;
    const timer = setTimeout(() => setDismissedMsg(authMessage), 2600);
    return () => clearTimeout(timer);
  }, [authMessage]);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await clearAuthSession();
      queryClient.clear();
      setShowLogoutModal(false);
      router.replace("/welcome");
    } catch (_error) {
      setShowLogoutModal(false);
      Alert.alert("Error", "Logout nahi ho saka");
    }
  };

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <ThemedConfirmModal
        visible={exitVisible}
        title="Exit app?"
        message="Do you want to leave GRADIANT? You will stay signed in until you tap Logout."
        cancelLabel="Stay"
        confirmLabel="Exit"
        onCancel={() => setExitVisible(false)}
        onConfirm={confirmExit}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28, paddingTop: 12 }}
        >
          {showBanner ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{authMessage}</Text>
            </View>
          ) : null}

          <View style={styles.topRow}>
            <Pressable
              onPress={() => router.push("/settings")}
              style={({ pressed }) => [
                styles.profilePress,
                pressed && { opacity: 0.92 },
              ]}
            >
              <LinearGradient
                colors={[colors.primaryDark, colors.primary]}
                style={styles.avatarRing}
              >
                <Image
                  source={
                    photoUri
                      ? { uri: photoUri }
                      : require("../assets/images/logo.png")
                  }
                  style={styles.avatarImg}
                  resizeMode={photoUri ? "cover" : "contain"}
                />
              </LinearGradient>
              <View style={styles.profileText}>
                <View style={styles.profileTitleRow}>
                  <Text style={styles.helloLabel}>Hello</Text>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={18}
                    color={colors.textMuted}
                  />
                </View>
                <Text style={styles.profileName} numberOfLines={1}>
                  {displayName}
                </Text>
                <Text style={styles.profileRole}>O Level Student</Text>
              </View>
            </Pressable>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <NotificationBellButton
                unreadCount={unreadCount}
                onPress={() => setShowNotificationsModal(true)}
              />
              <TouchableOpacity activeOpacity={0.8} onPress={handleLogout} hitSlop={8}>
                <View style={styles.iconBtn}>
                  <Ionicons name="log-out-outline" size={24} color={colors.textPrimary} />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          <LinearGradient
            colors={[colors.accentGradientStart, colors.accentGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCard}
          >
            <View style={styles.statInner}>
              <View style={styles.statIconWrap}>
                <MaterialCommunityIcons
                  name="chart-box-outline"
                  size={26}
                  color={colors.accent}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.statLabel}>Total questions asked</Text>
                <Text style={styles.statNumber}>{totalCount}</Text>
              </View>
              <View style={[styles.statBadge, { marginLeft: 10 }]}>
                <Text style={styles.statBadgeText}>This Status</Text>
              </View>
            </View>
          </LinearGradient>

          <SectionHeading title="Your subjects" icon="view-grid-outline" />

          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            <SubjectCard
              title="Mathematics"
              icon="calculator-variant"
              onPress={() => router.push("/maths")}
            />
            <SubjectCard
              title="History"
              icon="book-open-page-variant"
              onPress={() => router.push("/history")}
            />
            <SubjectCard
              title="Geography"
              icon="earth"
              onPress={() => router.push("/geography")}
            />
            <SubjectCard
              title="Economics"
              icon="chart-line"
              onPress={() => router.push("/economics")}
            />
          </View>

          <SectionHeading
            title="Chats"
            icon="history"
            style={{ marginTop: 22 }}
            onViewAll={() => router.push("/activity")}
          />

          <RecentActivityHome />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/onboarding")}
            style={{ marginTop: 20 }}
          >
            <View style={styles.tourBtn}>
              <View style={styles.tourBtnInner}>
                <MaterialCommunityIcons
                  name="play-circle-outline"
                  size={22}
                  color={colors.accent}
                />
                <Text style={styles.tourBtnText}>Replay intro tour</Text>
              </View>
            </View>
          </TouchableOpacity>
        </ScrollView>

        <NotificationsInboxModal
          visible={showNotificationsModal}
          onClose={() => setShowNotificationsModal(false)}
        />

        <Modal
          visible={showLogoutModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLogoutModal(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Logout</Text>
              <Text style={styles.modalText}>
                Are you sure you want to logout?
              </Text>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setShowLogoutModal(false)}
                >
                  <View style={[styles.modalBtn, styles.modalBtnCancel]}>
                    <Text style={styles.modalBtnCancelText}>Cancel</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.85} onPress={confirmLogout}>
                  <View style={[styles.modalBtn, styles.modalBtnDanger]}>
                    <Text style={styles.modalBtnDangerText}>Logout</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    banner: {
      marginBottom: 18,
      padding: 14,
      borderRadius: 20,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    bannerText: {
      color: colors.accent,
      fontWeight: "800",
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 22,
    },
    profilePress: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      marginRight: 8,
      paddingVertical: 4,
      paddingRight: 8,
    },
    profileText: {
      flex: 1,
      marginLeft: 12,
      minWidth: 0,
    },
    profileTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    helloLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    profileName: {
      color: colors.accent,
      fontWeight: "800",
      fontSize: 18,
      marginTop: 2,
    },
    profileRole: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    avatarRing: {
      width: 56,
      height: 56,
      borderRadius: 28,
      padding: 2,
      justifyContent: "center",
      alignItems: "center",
    },
    avatarImg: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.surface,
    },
    iconBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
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
    statIconWrap: {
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
    statNumber: {
      color: colors.textPrimary,
      fontSize: 32,
      fontWeight: "800",
      marginTop: 4,
    },
    statBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statBadgeText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
    },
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
      width: "100%",
    },
    tourBtnText: {
      marginLeft: 10,
      color: colors.accent,
      fontSize: 15,
      fontWeight: "700",
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    modalCard: {
      borderRadius: 22,
      padding: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "800",
    },
    modalText: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 22,
      marginTop: 8,
    },
    modalActions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginTop: 20,
      gap: 10,
    },
    modalBtn: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
    },
    modalBtnCancel: {
      borderColor: colors.cardBorder,
      backgroundColor: colors.surfaceAlt,
    },
    modalBtnDanger: {
      borderColor: colors.primaryDark,
      backgroundColor: colors.primary,
    },
    modalBtnCancelText: {
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 14,
    },
    modalBtnDangerText: {
      color: colors.buttonText,
      fontWeight: "800",
      fontSize: 14,
    },
  });
