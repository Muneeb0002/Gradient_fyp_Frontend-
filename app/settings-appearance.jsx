import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import SettingsSubScreen from "../components/settings/SettingsSubScreen";
import { DARK_COLORS, LIGHT_COLORS } from "../constants/Colors";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

const THEME_OPTIONS = [
  {
    key: "dark",
    title: "Dark Mode",
    subtitle: "Deep navy background with teal highlights",
    icon: "weather-night",
    palette: DARK_COLORS,
  },
  {
    key: "light",
    title: "Light Mode",
    subtitle: "White smoke canvas with classic blue buttons",
    icon: "white-balance-sunny",
    palette: LIGHT_COLORS,
  },
];

export default function SettingsAppearanceScreen() {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <SettingsSubScreen
      title="Appearance"
      subtitle="Choose how GRADIANT looks across your device"
    >
      <View style={styles.list}>
        {THEME_OPTIONS.map((option) => {
          const isActive = mode === option.key;
          const p = option.palette;

          return (
            <TouchableOpacity
              key={option.key}
              activeOpacity={0.82}
              onPress={() => setMode(option.key)}
            >
              <View style={[styles.card, isActive && styles.cardActive]}>
                <View style={styles.topRow}>
                  <View style={styles.titleWrap}>
                    <View style={[styles.iconBadge, isActive && styles.iconBadgeActive]}>
                      <MaterialCommunityIcons
                        name={option.icon}
                        size={22}
                        color={isActive ? colors.accent : colors.textSecondary}
                      />
                    </View>
                    <View style={styles.textCol}>
                      <Text style={styles.cardTitle}>{option.title}</Text>
                      <Text style={styles.cardSub}>{option.subtitle}</Text>
                    </View>
                  </View>

                  <View style={[styles.radio, isActive && styles.radioActive]}>
                    {isActive ? (
                      <MaterialCommunityIcons
                        name="check"
                        size={14}
                        color={colors.buttonText}
                      />
                    ) : null}
                  </View>
                </View>

                {/* Mini theme preview swatch */}
                <View
                  style={[
                    styles.previewBox,
                    { backgroundColor: p.backgroundStart, borderColor: p.cardBorder },
                  ]}
                >
                  <View
                    style={[
                      styles.previewCard,
                      { backgroundColor: p.surface, borderColor: p.cardBorder },
                    ]}
                  >
                    <View style={[styles.previewLine, { backgroundColor: p.textPrimary }]} />
                    <View
                      style={[
                        styles.previewLineShort,
                        { backgroundColor: p.textMuted },
                      ]}
                    />
                  </View>
                  <View style={[styles.previewBtn, { backgroundColor: p.primary }]}>
                    <Text style={[styles.previewBtnText, { color: p.buttonText }]}>
                      Button
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </SettingsSubScreen>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    list: { gap: 14 },
    card: {
      borderRadius: 22,
      padding: 18,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.cardBorder,
    },
    cardActive: {
      borderColor: colors.primary,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 14,
    },
    titleWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      flex: 1,
    },
    iconBadge: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    iconBadgeActive: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    textCol: { flex: 1 },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
    },
    cardSub: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    radio: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    radioActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    previewBox: {
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    previewCard: {
      flex: 1,
      borderRadius: 10,
      padding: 10,
      borderWidth: 1,
      gap: 6,
    },
    previewLine: {
      height: 7,
      width: "70%",
      borderRadius: 4,
    },
    previewLineShort: {
      height: 6,
      width: "45%",
      borderRadius: 3,
    },
    previewBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    previewBtnText: {
      fontSize: 12,
      fontWeight: "800",
    },
  });
