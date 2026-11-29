import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AdminScreenShell from "../../components/admin/AdminScreenShell";
import PortalPageHeader from "../../components/admin/PortalPageHeader";
import ProfileHeroCard from "../../components/admin/ProfileHeroCard";
import SectionCard from "../../components/shared/SectionCard";
import { ADMIN_PROFILE } from "../../constants/adminPortalData";
import Typography from "../../constants/Typography";
import usePortalProfile from "../../src/hooks/usePortalProfile";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function DetailRow({ label, value, icon, colors, styles }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <MaterialCommunityIcons name={icon} size={20} color={colors.accent} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function AdminProfileScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const profile = usePortalProfile(ADMIN_PROFILE);
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <AdminScreenShell>
      <PortalPageHeader
        title="Profile"
        subtitle="Your administrator account"
        icon="account-outline"
        onBack={() => router.back()}
      />

      <ProfileHeroCard
        name={fullName}
        email={profile.email}
        roleLabel="Administrator"
        meta={`Joined ${profile.joinedAt}`}
      />

      <SectionCard label="Account details" icon="card-account-details-outline">
        <DetailRow label="First name" value={profile.firstName} icon="account" colors={colors} styles={styles} />
        <DetailRow label="Last name" value={profile.lastName} icon="account-outline" colors={colors} styles={styles} />
        <DetailRow label="Email" value={profile.email} icon="email-outline" colors={colors} styles={styles} />
        <DetailRow label="Role" value="Administrator" icon="shield-check-outline" colors={colors} styles={styles} />
      </SectionCard>

      <SectionCard label="Preferences" icon="tune" style={styles.prefs}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setNotifyEnabled((v) => !v)}
        >
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Email notifications</Text>
            <View style={[styles.toggle, notifyEnabled && styles.toggleOn]}>
              <View style={[styles.knob, notifyEnabled && styles.knobOn]} />
            </View>
          </View>
        </TouchableOpacity>
      </SectionCard>
    </AdminScreenShell>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    rowIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
    },
    rowText: { flex: 1, marginLeft: 12 },
    rowLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.4,
    },
    rowValue: {
      color: colors.textPrimary,
      marginTop: 2,
      ...Typography.bodySmall,
    },
    prefs: { marginTop: 16 },
    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    toggleLabel: { color: colors.textSecondary, fontWeight: "600", fontSize: 14 },
    toggle: {
      width: 48,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.inputBorder,
      padding: 3,
      justifyContent: "center",
    },
    toggleOn: { backgroundColor: colors.primaryDark },
    knob: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.textMuted,
    },
    knobOn: { alignSelf: "flex-end", backgroundColor: colors.accent },
  });
