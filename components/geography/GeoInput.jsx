import { useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import Colors from "../../constants/Colors";

export default function GeoInput({ onSubmit, compact = false }) {
  const [text, setText] = useState("");

  return (
    <View>
      {!compact ? (
        <Text style={styles.label}>
          Enter your question (optional)
        </Text>
      ) : null}

      <TextInput
        placeholder="e.g. Explain Indus River system"
        placeholderTextColor={Colors.textMuted}
        value={text}
        onChangeText={setText}
        style={{
          backgroundColor: Colors.surfaceAlt,
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          color: Colors.white,
          minHeight: 100,
          padding: 16,
          borderRadius: 16,
          marginTop: compact ? 0 : 8,
          textAlignVertical: "top",
          fontSize: 15,
        }}
        multiline
      />

      <Pressable
        onPress={() => onSubmit({ text })}
        style={{
          backgroundColor: Colors.primary,
          borderWidth: 1,
          borderColor: Colors.primaryDark,
          paddingVertical: 16,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          marginTop: 16,
        }}
      >
        <Text style={{ color: "white", fontWeight: "700", fontSize: 16 }}>Analyze</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 8,
  },
});
