import { Pressable, Text } from "react-native";
import Colors from "../../constants/Colors";

export default function SecondaryButton({ title, handlePress, noMargin = false }) {
  return (
    <Pressable
      onPress={handlePress}
      style={[
        {
          borderWidth: 1,
          borderColor: Colors.primary,
          backgroundColor: Colors.surface,
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
        },
        noMargin ? { marginBottom: 0 } : { marginBottom: 12 },
      ]}
    >
      <Text
        style={{ color: Colors.white, fontSize: 16, fontWeight: "600" }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
