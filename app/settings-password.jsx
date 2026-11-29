import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import InputField from "../components/auth/InputField";
import PrimaryButton from "../components/auth/PrimaryButton";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";
import Colors from "../constants/Colors";
import { saveProfile } from "../lib/storage";

export default function SettingsPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSave = async () => {
    if (!password) {
      Alert.alert("Password required", "Enter a new password to update.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "New password and confirmation must match.");
      return;
    }
    await saveProfile({ password });
    Alert.alert("Saved", "Your settings have been updated.");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <SettingsSubScreen
      title="Change Password"
      subtitle="Update your account security credentials"
      withKeyboardAvoiding
    >
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="shield-lock-outline" size={18} color={Colors.accent} />
          <Text style={styles.cardTitle}>Security</Text>
        </View>
        <Text style={styles.hint}>Leave blank to keep your current password.</Text>
        <InputField
          label="New Password"
          placeholder="••••••••"
          passwordToggle
          value={password}
          onChangeText={setPassword}
        />
        <InputField
          label="Confirm Password"
          placeholder="••••••••"
          passwordToggle
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
      </View>

      <PrimaryButton title="Save Changes" handlePress={handleSave} />
    </SettingsSubScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  cardTitle: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  hint: { color: Colors.textMuted, fontSize: 12, marginBottom: 12, lineHeight: 18 },
});

