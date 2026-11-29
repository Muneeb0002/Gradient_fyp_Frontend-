import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function PrimaryButton({
  title,
  handlePress,
  isLoading = false,
  noMargin = false,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      disabled={isLoading}
      style={[
        styles.base,
        noMargin ? styles.noMargin : styles.withMargin,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.buttonText} />
      ) : typeof title === "string" ? (
        <Text style={styles.label}>{title}</Text>
      ) : (
        title
      )}
    </TouchableOpacity>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    base: {
      backgroundColor: colors.primary,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    withMargin: {
      marginBottom: 12,
    },
    noMargin: {
      marginBottom: 0,
    },
    label: {
      color: colors.buttonText,
      ...Typography.button,
    },
  });
