import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";
import Colors from "../../constants/Colors";

/** `icon` = MaterialCommunityIcons name. */
export default function SubjectCard({ title, icon, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: "48%",
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
      }}
    >
      <MaterialCommunityIcons name={icon} size={30} color={Colors.accent} />
      <Text
        style={{ color: Colors.white, marginTop: 8, fontWeight: "600", fontSize: 14 }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
