import { StyleSheet, Text, TextInput, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function QuestionInput({
  hideLabel = false,
  value,
  onChangeText,
  placeholder = "Type your question...",
  helperText,
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const controlled = value !== undefined && onChangeText !== undefined;

  return (
    <View style={styles.wrap}>
      {!hideLabel ? <Text style={styles.label}>Enter your question</Text> : null}

      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}

      <TextInput
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline
        style={[styles.input, hideLabel && styles.inputNoLabel]}
        {...(controlled ? { value, onChangeText } : {})}
      />
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: { marginBottom: 16 },
    label: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
      marginBottom: 8,
    },
    helper: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 17,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      color: colors.textPrimary,
      minHeight: 120,
      padding: 16,
      borderRadius: 16,
      marginTop: 8,
      textAlignVertical: "top",
      fontSize: 15,
    },
    inputNoLabel: {
      marginTop: 0,
    },
  });
