import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
  icon = "",
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const handleClose = () => {
    if (!loading && onCancel) onCancel();
  };

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={visible}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        <Pressable
          style={styles.dismissLayer}
          onPress={handleClose}
          disabled={loading}
        />
        <View style={styles.card}>
          <View
            style={[
              styles.accentBar,
              destructive && { backgroundColor: colors.danger },
            ]}
          />
          <View style={styles.body}>
            {icon ? (
              <View
                style={[
                  styles.iconWrap,
                  destructive && styles.iconWrapDanger,
                ]}
              >
                <MaterialCommunityIcons
                  name={icon}
                  size={28}
                  color={destructive ? colors.danger : colors.accent}
                />
              </View>
            ) : null}
            <Text style={styles.title}>{title}</Text>
            {message ? <Text style={styles.message}>{message}</Text> : null}
            <View style={styles.actions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleClose}
                disabled={loading}
                style={styles.btnWrap}
              >
                <View style={[styles.btn, styles.btnCancel]}>
                  <Text style={styles.btnCancelText}>{cancelLabel}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onConfirm}
                disabled={loading}
                style={styles.btnWrap}
              >
                <View
                  style={[
                    styles.btn,
                    destructive ? styles.btnDanger : styles.btnConfirm,
                  ]}
                >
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
    root: {
      flex: 1,
      backgroundColor: colors.backdrop,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 26,
    },
    dismissLayer: {
      ...StyleSheet.absoluteFillObject,
    },
    card: {
      width: "100%",
      maxWidth: 400,
      backgroundColor: colors.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.22,
          shadowRadius: 20,
        },
        android: {
          elevation: 10,
        },
      }),
    },
    accentBar: {
      height: 3,
      width: "100%",
      backgroundColor: colors.accent,
    },
    body: {
      paddingHorizontal: 22,
      paddingTop: 22,
      paddingBottom: 20,
      alignItems: "center",
    },
    iconWrap: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    iconWrapDanger: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: "800",
      textAlign: "center",
      marginBottom: 8,
    },
    message: {
      color: colors.textSecondary,
      fontSize: 14.5,
      lineHeight: 21,
      textAlign: "center",
      marginBottom: 22,
    },
    actions: {
      flexDirection: "row",
      gap: 10,
      width: "100%",
    },
    btnWrap: {
      flex: 1,
    },
    btn: {
      borderRadius: 14,
      paddingVertical: 13,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      minHeight: 48,
    },
    btnCancel: {
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.cardBorder,
    },
    btnCancelText: {
      color: colors.textSecondary,
      fontSize: 14.5,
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
      fontSize: 14.5,
      fontWeight: "800",
    },
  });
