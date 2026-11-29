import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemedStyles } from "../../src/store/useThemeStore";

/**
 * App-themed dialog instead of system Alert.
 */
export default function ThemedMessageModal({
  visible,
  title = "Notice",
  message,
  onClose,
  confirmLabel = "OK",
}) {
  const styles = useThemedStyles(makeStyles);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={styles.dismissLayer} onPress={onClose} />
        <View style={styles.center} pointerEvents="box-none">
          <View style={styles.card}>
            <View style={styles.accentBar} />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
            <TouchableOpacity activeOpacity={0.85} onPress={onClose}>
              <View style={styles.button}>
                <Text style={styles.buttonText}>{confirmLabel}</Text>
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
      paddingHorizontal: 28,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingBottom: 18,
      paddingHorizontal: 20,
      paddingTop: 0,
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
    button: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.primaryDark,
    },
    buttonText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "800",
    },
  });
