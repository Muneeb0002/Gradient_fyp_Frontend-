import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function ThemedConfirmModal({
  visible,
  title = "Confirm",
  message,
  cancelLabel = "Cancel",
  confirmLabel = "Exit",
  onCancel,
  onConfirm,
  destructive = false,
  loading = false,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.root}>
        <Pressable style={styles.dismissLayer} onPress={onCancel} disabled={loading} />
        <View style={styles.center} pointerEvents="box-none">
          <View style={styles.card}>
            <View
              style={[
                styles.accentBar,
                destructive && { backgroundColor: colors.danger },
              ]}
            />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
            <View style={styles.actions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onCancel}
                disabled={loading}
                style={{ flex: 1 }}
              >
                <View style={[styles.btn, styles.btnCancel]}>
                  <Text style={styles.btnCancelText}>{cancelLabel}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onConfirm}
                disabled={loading}
                style={{ flex: 1 }}
              >
                <View style={[styles.btn, destructive ? styles.btnDanger : styles.btnConfirm]}>
                  {loading ? (
                    <ActivityIndicator size="small" color={colors.buttonText} />
                  ) : (
                    <Text style={styles.btnConfirmText}>{confirmLabel}</Text>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backdrop },
    dismissLayer: { ...StyleSheet.absoluteFillObject },
    center: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "center",
      paddingHorizontal: 28,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingBottom: 18,
      paddingHorizontal: 20,
      overflow: "hidden",
    },
    accentBar: {
      height: 3,
      backgroundColor: colors.accent,
      marginHorizontal: -20,
      marginBottom: 16,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
      marginBottom: 10,
    },
    message: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 22,
      marginBottom: 20,
    },
    actions: { flexDirection: "row", gap: 10 },
    btn: {
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      borderWidth: 1,
    },
    btnCancel: {
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.cardBorder,
    },
    btnCancelText: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: "700",
    },
    btnConfirm: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    btnDanger: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
    btnConfirmText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
  });
