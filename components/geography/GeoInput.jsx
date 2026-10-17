import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Colors from "../../constants/Colors";

export default function GeoInput({ onSubmit, compact = false, onFocus }) {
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
          color={Colors.accent}
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="e.g. Indus River, Thar Desert, Tarbela Dam..."
          placeholderTextColor={Colors.textMuted}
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
              color={Colors.textMuted}
            />
          </Pressable>
        ) : null}
        <Pressable
          onPress={handleAction}
          hitSlop={8}
          style={({ pressed }) => [
            styles.inlineActionBtn,
            pressed && { opacity: 0.8 },
          ]}
        >
          <MaterialCommunityIcons
            name="arrow-right-bold"
            size={18}
            color={Colors.white}
          />
        </Pressable>
      </View>

      <Pressable
        onPress={handleAction}
        style={({ pressed }) => [
          styles.analyzeBtn,
          pressed && styles.analyzeBtnPressed,
        ]}
      >
        <MaterialCommunityIcons
          name="compass-outline"
          size={20}
          color={Colors.white}
          style={{ marginRight: 8 }}
        />
        <Text style={styles.analyzeBtnText}>Analyze & Visualize</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 16,
    paddingHorizontal: 12,
    minHeight: 52,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: Colors.white,
    fontSize: 15,
    paddingVertical: 12,
  },
  clearBtn: {
    padding: 4,
    marginRight: 4,
  },
  inlineActionBtn: {
    backgroundColor: Colors.primary,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  analyzeBtn: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.primaryDark,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  analyzeBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  analyzeBtnText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
});
