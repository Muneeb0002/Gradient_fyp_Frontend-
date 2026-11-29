import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import InputField from "../components/auth/InputField";
import PrimaryButton from "../components/auth/PrimaryButton";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";
import Colors from "../constants/Colors";
import { getProfile, saveProfile } from "../lib/storage";

export default function SettingsProfileScreen() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    getProfile().then((p) => {
      if (!active) return;
      setDisplayName(p.displayName ?? "");
      setEmail(p.email ?? "");
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    await saveProfile({
      displayName: displayName.trim() || "Student",
      email: email.trim(),
    });
    Alert.alert("Saved", "Your settings have been updated.");
  };

  return (
    <SettingsSubScreen
      title="My Profile"
      subtitle="View your quick stats and update your profile details"
      withKeyboardAvoiding
    >
      {/* ── Quick Stats Row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statBoxNum}>25</Text>
          <Text style={styles.statBoxLabel}>Questions</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMid]}>
          <Text style={styles.statBoxNum}>4</Text>
          <Text style={styles.statBoxLabel}>Subjects</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statBoxNum}>A*</Text>
          <Text style={styles.statBoxLabel}>Target</Text>
        </View>
      </View>

      {/* ── Profile Info Card ── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="account-edit-outline" size={18} color={Colors.accent} />
          <Text style={styles.cardTitle}>Profile Information</Text>
        </View>
        <InputField
          label="Display Name"
          placeholder="Your name"
          value={displayName}
          onChangeText={setDisplayName}
        />
        <InputField
          label="Email Address"
          placeholder="you@school.edu"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <PrimaryButton title="Save Changes" handlePress={handleSave} />
    </SettingsSubScreen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", marginBottom: 16, gap: 10 },
  statBox: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: "center",
  },
  statBoxMid: {
    borderColor: "rgba(79,209,197,0.3)",
    backgroundColor: "rgba(79,209,197,0.07)",
  },
  statBoxNum: { color: Colors.accent, fontSize: 22, fontWeight: "800" },
  statBoxLabel: { color: Colors.textMuted, fontSize: 11, fontWeight: "600", marginTop: 4 },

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
});

