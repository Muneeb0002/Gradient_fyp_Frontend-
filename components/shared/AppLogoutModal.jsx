import { Ionicons } from "@expo/vector-icons";
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

/** Same logout confirm dialog as Settings screen */
export default function AppLogoutModal({
  visible,
  onCancel,
  onConfirm,
  title = "Logout",
  message = "Are you sure you want to logout? You will need to login again.",
  cancelLabel = "Cancel",
  confirmLabel = "Yes, Logout",
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalIconWrap}>
            <Ionicons name="log-out-outline" size={32} color={colors.danger} />
          </View>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalText}>{message}</Text>
          <View style={styles.modalActions}>
            <TouchableOpacity activeOpacity={0.8} onPress={onCancel} style={{ flex: 1 }}>
              <View style={styles.modalBtnCancel}>
                <Text style={styles.modalBtnCancelText}>{cancelLabel}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} onPress={onConfirm} style={{ flex: 1 }}>
              <View style={styles.modalBtnLogout}>
                <Text style={styles.modalBtnLogoutText}>{confirmLabel}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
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
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 20 },
          shadowOpacity: 0.3,
          shadowRadius: 24,
        },
        android: { elevation: 12 },
      }),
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
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: "800",
      marginBottom: 8,
    },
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
    modalBtnCancelText: {
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 15,
    },
    modalBtnLogout: {
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      alignItems: "center",
    },
    modalBtnLogoutText: {
      color: colors.danger,
      fontWeight: "800",
      fontSize: 15,
    },
  });
