import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import { clearAuthSession } from "../../lib/authSession";
import { getProfile, saveProfile } from "../../lib/storage";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const SETTINGS_MENU_ITEMS = [
  {
    key: "profile",
    label: "My Profile",
    icon: "account-outline",
    route: "/settings-profile",
  },
  {
    key: "password",
    label: "Change Password",
    icon: "lock-outline",
    route: "/settings-password",
  },
  {
    key: "memberships",
    label: "My Memberships",
    icon: "card-account-details-outline",
    route: "/settings-memberships",
  },
  {
    key: "appearance",
    label: "Appearance",
    icon: "palette-outline",
    route: "/settings-appearance",
  },
  {
    key: "about",
    label: "About",
    icon: "information-outline",
    route: "/settings-about",
  },
];

export default function SettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUri, setPhotoUri] = useState("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const load = useCallback(async () => {
    const p = await getProfile();
    setDisplayName(p.displayName ?? "");
    setEmail(p.email ?? "");
    setPhotoUri(p.photoUri ?? "");
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow photo library access to set a profile photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);
      await saveProfile({ photoUri: uri });
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await clearAuthSession();
      queryClient.clear();
      setShowLogoutModal(false);
      router.replace("/welcome");
    } catch {
      setShowLogoutModal(false);
      Alert.alert("Error", "Logout failed, try again.");
    }
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Page Header ── */}
          <View style={styles.pageHeader}>
            <Text style={styles.pageTitle}>Settings</Text>
            <Text style={styles.pageSub}>Manage your profile and preferences</Text>
          </View>

          {/* ── Avatar Card ── */}
          <View style={styles.avatarCard}>
            <TouchableOpacity activeOpacity={0.85} onPress={pickPhoto}>
              <View style={styles.avatarWrap}>
                <LinearGradient
                  colors={[colors.primaryDark, colors.primary, colors.accent]}
                  style={styles.avatarRing}
                >
                  <Image
                    source={photoUri ? { uri: photoUri } : require("../../assets/images/logo.png")}
                    style={styles.avatarImg}
                    resizeMode={photoUri ? "cover" : "contain"}
                  />
                </LinearGradient>
                <View style={styles.cameraFab}>
                  <MaterialCommunityIcons name="camera" size={15} color={colors.white} />
                </View>
              </View>
            </TouchableOpacity>

            <Text style={styles.avatarName}>{displayName || "Your Name"}</Text>
            <Text style={styles.avatarEmail}>{email || "—"}</Text>

            <View style={styles.avatarBadge}>
              <MaterialCommunityIcons name="school-outline" size={14} color={colors.accent} />
              <Text style={styles.avatarBadgeText}>O Level Student</Text>
            </View>
          </View>

          {/* ── Grouped Navigation Menu ── */}
          <View style={styles.menuCard}>
            {SETTINGS_MENU_ITEMS.map((item, idx) => {
              const isLast = idx === SETTINGS_MENU_ITEMS.length - 1;
              return (
                <TouchableOpacity
                  key={item.key}
                  activeOpacity={0.72}
                  onPress={() => router.push(item.route)}
                >
                  <View style={[styles.menuRow, !isLast && styles.menuRowBorder]}>
                    <View style={styles.menuLeft}>
                      <MaterialCommunityIcons name={item.icon} size={22} color={colors.accent} />
                      <Text style={styles.menuLabel}>{item.label}</Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={22}
                      color={colors.textMuted}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Logout Card ── */}
          <View style={styles.logoutCard}>
            <TouchableOpacity activeOpacity={0.75} onPress={handleLogout}>
              <View style={styles.logoutInner}>
                <Ionicons name="log-out-outline" size={22} color={colors.danger} />
                <Text style={styles.logoutText}>Logout</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ height: 110 }} />
        </ScrollView>

        {/* ── Custom Logout Confirmation Modal ── */}
        <Modal
          visible={showLogoutModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLogoutModal(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalIconWrap}>
                <Ionicons name="log-out-outline" size={32} color={colors.danger} />
              </View>
              <Text style={styles.modalTitle}>Logout</Text>
              <Text style={styles.modalText}>
                Are you sure you want to logout? You will need to login again.
              </Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShowLogoutModal(false)}
                  style={{ flex: 1 }}
                >
                  <View style={styles.modalBtnCancel}>
                    <Text style={styles.modalBtnCancelText}>Cancel</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={confirmLogout}
                  style={{ flex: 1 }}
                >
                  <View style={styles.modalBtnLogout}>
                    <Text style={styles.modalBtnLogoutText}>Yes, Logout</Text>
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
    scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },

    pageHeader: { marginBottom: 16, paddingTop: 10 },
    pageTitle: { color: colors.textPrimary, fontSize: 28, fontWeight: "800", letterSpacing: 0.3 },
    pageSub: { color: colors.textMuted, fontSize: 14, marginTop: 4 },

    avatarCard: {
      borderRadius: 22,
      padding: 24,
      marginBottom: 14,
      backgroundColor: colors.surfaceCard,
      borderWidth: 1,
      borderColor: colors.cardBorderSoft,
      alignItems: "center",
    },
    avatarWrap: { width: 92, height: 92, marginBottom: 14 },
    avatarRing: {
      width: 92,
      height: 92,
      borderRadius: 46,
      padding: 3,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarImg: { width: 86, height: 86, borderRadius: 43, backgroundColor: colors.surface },
    cameraFab: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.primaryDark,
      borderWidth: 2,
      borderColor: colors.surfaceCard,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarName: { color: colors.textPrimary, fontSize: 20, fontWeight: "800", textAlign: "center" },
    avatarEmail: { color: colors.textSecondary, fontSize: 13, marginTop: 4, textAlign: "center" },
    avatarBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    avatarBadgeText: { color: colors.accent, fontSize: 12, fontWeight: "700" },

    menuCard: {
      borderRadius: 22,
      marginBottom: 14,
      backgroundColor: colors.surfaceCard,
      borderWidth: 1,
      borderColor: colors.cardBorderSoft,
      overflow: "hidden",
    },
    menuRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      paddingVertical: 16,
    },
    menuRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    menuLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      flex: 1,
    },
    menuLabel: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "600",
    },

    logoutCard: {
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.cardBorderSoft,
      backgroundColor: colors.surfaceCard,
      overflow: "hidden",
    },
    logoutInner: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingVertical: 16,
      gap: 14,
    },
    logoutText: { color: colors.danger, fontSize: 16, fontWeight: "700" },

    // Logout Modal
    modalBackdrop: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    modalCard: {
      borderRadius: 24,
      padding: 24,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
    },
    modalIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    modalTitle: { color: colors.textPrimary, fontSize: 22, fontWeight: "800", marginBottom: 8 },
    modalText: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
      textAlign: "center",
      marginBottom: 24,
    },
    modalActions: { flexDirection: "row", gap: 12, width: "100%" },
    modalBtnCancel: {
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
    },
    modalBtnCancelText: { color: colors.textSecondary, fontWeight: "700", fontSize: 15 },
    modalBtnLogout: {
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      alignItems: "center",
    },
    modalBtnLogoutText: { color: colors.danger, fontWeight: "800", fontSize: 15 },
  });
