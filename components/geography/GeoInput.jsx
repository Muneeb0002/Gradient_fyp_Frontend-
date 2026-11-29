import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function GeoInput({ onSubmit, compact = false, onFocus }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [text, setText] = useState("");

  const handleClear = () => {
    setText("");
  };

  const handleAction = () => {
    if (onSubmit) {
      onSubmit({ text: text.trim() });
    }
  };

  return (
    <View style={styles.wrapper}>
      {!compact ? (
        <Text style={styles.label}>Enter your question or topic</Text>
      ) : null}

      <View style={styles.inputContainer}>
        <MaterialCommunityIcons
          name="map-search-outline"
          size={20}
          color={colors.accent}
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="e.g. Indus River, Thar Desert, Tarbela Dam..."
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          onFocus={onFocus}
          returnKeyType="search"
          onSubmitEditing={handleAction}
          style={styles.input}
          multiline={!compact}
        />
        {text.length > 0 ? (
          <Pressable onPress={handleClear} hitSlop={8} style={styles.clearBtn}>
            <MaterialCommunityIcons
              name="close-circle"
              size={18}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
        <TouchableOpacity activeOpacity={0.8} onPress={handleAction} hitSlop={8}>
          <View style={styles.inlineActionBtn}>
            <MaterialCommunityIcons
              name="arrow-right-bold"
              size={18}
              color={colors.buttonText}
            />
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.85} onPress={handleAction}>
        <View style={styles.analyzeBtn}>
          <MaterialCommunityIcons
            name="compass-outline"
            size={20}
            color={colors.buttonText}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.analyzeBtnText}>Analyze & Visualize</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrapper: {
      width: "100%",
    },
    label: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
      marginTop: 4,
      marginBottom: 8,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 16,
      paddingHorizontal: 12,
      minHeight: 52,
    },
    searchIcon: {
      marginRight: 8,
    },
    input: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      paddingVertical: 12,
    },
    clearBtn: {
      padding: 4,
      marginRight: 4,
    },
    inlineActionBtn: {
      backgroundColor: colors.primary,
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 4,
    },
    analyzeBtn: {
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 14,
      borderRadius: 16,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.primaryDark,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 3,
    },
    analyzeBtnText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
  });
