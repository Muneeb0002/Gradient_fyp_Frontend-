import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import InputField from "../components/auth/InputField";
import PrimaryButton from "../components/auth/PrimaryButton";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";
import ThemedConfirmModal from "../components/shared/ThemedConfirmModal";
import ThemedMessageModal from "../components/shared/ThemedMessageModal";
import { getProfile, saveProfile } from "../lib/storage";
import { useDeleteAccount } from "../src/hooks/useDeleteAccount";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

const getDeleteErrorMessage = (error) => {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.message;

  if (status === 401) {
    return serverMessage || "Your session has expired. Please log in again.";
  }
  if (status === 403) {
    return serverMessage || "Admin accounts cannot be deleted through user account deletion.";
  }
  if (status === 404) {
    return serverMessage || "User not found.";
  }
  return serverMessage || "Could not delete your account right now. Please try again.";
};

export default function SettingsProfileScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [errorModal, setErrorModal] = useState(null);
  const { mutateAsync: deleteAccount, isPending: isDeleting } = useDeleteAccount();

  useEffect(() => {
    let active = true;
    getProfile().then((p) => {
      if (!active) return;
      setDisplayName(p.displayName ?? "");
      setEmail(p.email ?? "");
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    await saveProfile({
      displayName: displayName.trim() || "Student",
      email: email.trim(),
    });
    Alert.alert("Saved", "Your settings have been updated.");
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteAccount();
      setDeleteModalVisible(false);
      if (Platform.OS === "android") {
        ToastAndroid.show("Account deleted", ToastAndroid.SHORT);
      } else {
        Alert.alert("Account Deleted", "Your account has been permanently deleted.");
      }
      router.replace("/welcome");
    } catch (error) {
      setDeleteModalVisible(false);
      setErrorModal({
        title: "Delete Failed",
        message: getDeleteErrorMessage(error),
      });
    }
  };

  return (
    <SettingsSubScreen
      title="My Profile"
      subtitle="View your quick stats and update your profile details"
      withKeyboardAvoiding
    >
      {/* ── Quick Stats Row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statBoxNum}>25</Text>
          <Text style={styles.statBoxLabel}>Questions</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMid]}>
          <Text style={styles.statBoxNum}>4</Text>
          <Text style={styles.statBoxLabel}>Subjects</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statBoxNum}>A*</Text>
          <Text style={styles.statBoxLabel}>Target</Text>
        </View>
      </View>

      {/* ── Profile Info Card ── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="account-edit-outline" size={18} color={colors.accent} />
          <Text style={styles.cardTitle}>Profile Information</Text>
        </View>
        <InputField
          label="Display Name"
          placeholder="Your name"
          value={displayName}
          onChangeText={setDisplayName}
        />
        <InputField
          label="Email Address"
          placeholder="you@school.edu"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <PrimaryButton title="Save Changes" handlePress={handleSave} />

      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => setDeleteModalVisible(true)}
        disabled={isDeleting}
        style={styles.deleteWrap}
      >
        <View style={styles.deleteBtn}>
          <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
          <Text style={styles.deleteBtnText}>Delete Account</Text>
        </View>
      </TouchableOpacity>

      <ThemedConfirmModal
        visible={deleteModalVisible}
        title="Delete Account"
        message="Are you sure you want to permanently delete your account? All your notifications and learning history will be removed and cannot be undone."
        cancelLabel="Cancel"
        confirmLabel="Delete Account"
        destructive={true}
        loading={isDeleting}
        onCancel={() => !isDeleting && setDeleteModalVisible(false)}
        onConfirm={handleConfirmDelete}
      />

      <ThemedMessageModal
        visible={!!errorModal}
        title={errorModal?.title ?? "Error"}
        message={errorModal?.message ?? ""}
        onClose={() => setErrorModal(null)}
        confirmLabel="OK"
      />
    </SettingsSubScreen>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    statsRow: { flexDirection: "row", marginBottom: 16, gap: 10 },
    statBox: {
      flex: 1,
      borderRadius: 18,
      padding: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
    },
    statBoxMid: {
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentSoft,
    },
    statBoxNum: { color: colors.accent, fontSize: 22, fontWeight: "800" },
    statBoxLabel: { color: colors.textMuted, fontSize: 11, fontWeight: "600", marginTop: 4 },

    card: {
      borderRadius: 22,
      padding: 18,
      marginBottom: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
    cardTitle: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "800",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    deleteWrap: {
      marginTop: 14,
    },
    deleteBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      paddingVertical: 15,
      borderRadius: 18,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    deleteBtnText: {
      color: colors.danger,
      fontSize: 16,
      fontWeight: "800",
    },
  });
