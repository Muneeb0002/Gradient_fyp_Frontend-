import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function InputField({
  label,
  placeholder,
  secureTextEntry = false,
  passwordToggle = false,
  value,
  onChangeText,
  error,
  ...rest
}) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const controlled = value !== undefined && onChangeText !== undefined;
  const [passwordHidden, setPasswordHidden] = useState(true);
  const effectiveSecure = passwordToggle ? passwordHidden : secureTextEntry;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrap}>
        <TextInput
          {...rest}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={effectiveSecure}
          {...(controlled ? { value, onChangeText } : {})}
          style={[
            styles.input,
            error ? styles.inputError : null,
            passwordToggle ? styles.inputWithToggle : null,
          ]}
        />
        {passwordToggle ? (
          <Pressable
            onPress={() => setPasswordHidden((h) => !h)}
            hitSlop={10}
            style={styles.toggleBtn}
            accessibilityLabel={passwordHidden ? "Show password" : "Hide password"}
          >
            <Ionicons
              name={passwordHidden ? "eye-outline" : "eye-off-outline"}
              size={22}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrapper: { marginBottom: 16 },
    label: {
      color: colors.textSecondary,
      marginBottom: 8,
      fontSize: 14,
      fontWeight: "500",
    },
    inputWrap: { position: "relative" },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      color: colors.textPrimary,
      paddingVertical: 14,
      paddingLeft: 16,
      paddingRight: 16,
      borderRadius: 16,
      fontSize: 15,
    },
    inputError: { borderColor: colors.danger },
    inputWithToggle: { paddingRight: 48 },
    toggleBtn: {
      position: "absolute",
      right: 12,
      top: 0,
      bottom: 0,
      justifyContent: "center",
    },
    errorText: {
      color: colors.danger,
      fontSize: 12,
      marginTop: 6,
      fontWeight: "600",
    },
  });
