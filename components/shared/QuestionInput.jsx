import { Text, TextInput, View } from "react-native";
import Colors from "../../constants/Colors";

export default function QuestionInput({
  hideLabel = false,
  value,
  onChangeText,
  placeholder = "Type your question...",
  helperText,
}) {
  const controlled = value !== undefined && onChangeText !== undefined;
  return (
    <View style={{ marginBottom: 16 }}>
      {!hideLabel ? (
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: "600", marginBottom: 8 }}>
          Enter your question
        </Text>
      ) : null}

      {helperText ? (
        <Text
          style={{
            color: Colors.textMuted,
            fontSize: 12,
            lineHeight: 17,
            marginBottom: 8,
          }}
        >
          {helperText}
        </Text>
      ) : null}

      <TextInput
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        multiline
        style={{
          backgroundColor: Colors.surfaceAlt,
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          color: Colors.white,
          minHeight: 120,
          padding: 16,
          borderRadius: 16,
          marginTop: hideLabel ? 0 : 8,
          textAlignVertical: "top",
          fontSize: 15,
        }}
        {...(controlled
          ? { value, onChangeText }
          : {})}
      />
    </View>
  );
}
