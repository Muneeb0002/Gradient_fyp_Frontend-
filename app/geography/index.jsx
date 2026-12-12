import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const GEOGRAPHY_MODES = [
  {
    route: "/geography/maps",
    icon: "map-outline",
    watermarkIcon: "map-legend",
    badge: "INTERACTIVE MODE",
    badgeIcon: "circle-medium",
    title: "Maps & GIS Layers",
    subtitle: "GIS map + layers for O Level",
    hint: "Search themes like rivers, crops, or infrastructure with interactive visual layers.",
    chips: ["Interactive Maps", "Layer Controls", "GIS Data"],
    footerPrompt: "Start Exploring",
    ctaLabel: "Go",
  },
  {
    route: "/geography/theory",
    icon: "book-open-variant",
    watermarkIcon: "book-open-page-variant-outline",
    badge: "RECOMMENDED • EXAM PREP",
    badgeIcon: "star",
    title: "Theory & Long Answers",
    subtitle: "Examiner-style structure",
    hint: "Best for structured text questions, long geography answers, and examiner marking schemes.",
    chips: ["Structured Answers", "Examiner Tips", "Past Papers"],
    footerPrompt: "Start Learning",
    ctaLabel: "Start",
  },
  {
    route: "/geography/image",
    icon: "image-search-outline",
    watermarkIcon: "image-filter-hdr",
    badge: "SOURCE-BASED ANALYSIS",
    badgeIcon: "star-four-points",
    title: "Image & Source Analysis",
    subtitle: "Upload sources for visual analysis",
    hint: "Analyze topographic photos, satellite images, and geographic source diagrams.",
    chips: ["Diagram Practice", "Upload Sources", "Visual Data"],
    footerPrompt: "Upload & Analyze",
    ctaLabel: "Analyze",
  },
];

export default function GeographyModeScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Top Back Pill */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backPill}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={20}
              color={colors.textPrimary}
            />
            <View>
              <Text style={styles.backTitle}>Back</Text>
              <Text style={styles.backSub}>SUBJECTS / O-LEVEL</Text>
            </View>
          </TouchableOpacity>

          {/* Hero Header */}
          <View style={styles.heroRow}>
            <View style={styles.heroIconBox}>
              <MaterialCommunityIcons name="earth" size={30} color={colors.accent} />
            </View>
            <View style={styles.heroTextCol}>
              <View style={styles.heroTag}>
                <Text style={styles.heroTagText}>CAMBRIDGE O LEVEL • GEOGRAPHY</Text>
              </View>
              <Text style={styles.heroTitle}>Geography</Text>
              <Text style={styles.heroSubtitle}>
                Select a learning mode to practice
              </Text>
              <View style={styles.heroMetaRow}>
                <View style={styles.accentBar} />
                <Text style={styles.heroMetaText}>3 Modes Available</Text>
              </View>
            </View>
          </View>

          {/* Learning Mode Cards */}
          <View style={styles.grid}>
            {GEOGRAPHY_MODES.map((mode) => (
              <TouchableOpacity
                key={mode.route}
                activeOpacity={0.85}
                onPress={() => router.push(mode.route)}
              >
                <View style={styles.modeCard}>
                  <LinearGradient
                    colors={[colors.accentGradientStart, colors.accentGradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.modeCardInner}
                  >
                    <View pointerEvents="none" style={styles.watermarkWrap}>
                      <MaterialCommunityIcons
                        name={mode.watermarkIcon}
                        size={76}
                        color={colors.accent}
                      />
                    </View>

                    <View style={styles.cardTopRow}>
                      <View style={styles.modeIconWrap}>
                        <MaterialCommunityIcons
                          name={mode.icon}
                          size={24}
                          color={colors.accent}
                        />
                      </View>
                      <View style={styles.modeBadge}>
                        <MaterialCommunityIcons
                          name={mode.badgeIcon}
                          size={12}
                          color={colors.accent}
                        />
                        <Text style={styles.modeBadgeText}>{mode.badge}</Text>
                      </View>
                    </View>

                    <Text style={styles.modeTitle}>{mode.title}</Text>
                    <Text style={styles.modeSubtitle}>{mode.subtitle}</Text>
                    <Text style={styles.modeHint}>{mode.hint}</Text>

                    <View style={styles.chipsRow}>
                      {mode.chips.map((chip) => (
                        <View key={chip} style={styles.chip}>
                          <Text style={styles.chipText}>• {chip}</Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.cardFooter}>
                      <View style={styles.footerLeft}>
                        <Text style={styles.footerPrompt}>{mode.footerPrompt}</Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={16}
                          color={colors.textSecondary}
                        />
                      </View>
                      <View style={styles.ctaPill}>
                        <Text style={styles.ctaText}>{mode.ctaLabel}</Text>
                        <MaterialCommunityIcons
                          name="arrow-right"
                          size={14}
                          color={colors.buttonText}
                        />
                      </View>
                    </View>
                  </LinearGradient>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 44,
      paddingTop: 10,
    },
    backPill: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      gap: 10,
    },
    backTitle: {
      fontSize: 13.5,
      fontWeight: "700",
      color: colors.textPrimary,
      lineHeight: 16,
    },
    backSub: {
      fontSize: 9.5,
      fontWeight: "700",
      color: colors.textMuted,
      letterSpacing: 0.6,
      marginTop: 1,
    },
    heroRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 18,
      marginBottom: 20,
    },
    heroIconBox: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accentSoft,
      borderWidth: 1.2,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.14,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    heroTextCol: {
      flex: 1,
      marginLeft: 14,
      minWidth: 0,
    },
    heroTag: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    heroTagText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textSecondary,
      letterSpacing: 0.5,
    },
    heroTitle: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.textPrimary,
      letterSpacing: -0.4,
      marginTop: 4,
    },
    heroSubtitle: {
      fontSize: 13.5,
      color: colors.textSecondary,
      marginTop: 2,
    },
    heroMetaRow: {
      marginTop: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    accentBar: {
      width: 36,
      height: 3.5,
      borderRadius: 2,
      backgroundColor: colors.primary,
    },
    heroMetaText: {
      fontSize: 11.5,
      fontWeight: "600",
      color: colors.textMuted,
    },
    grid: {
      flexDirection: "column",
      gap: 16,
      width: "100%",
      alignSelf: "stretch",
    },
    modeCard: {
      width: "100%",
      alignSelf: "stretch",
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.accentBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    modeCardInner: {
      width: "100%",
      padding: 18,
      position: "relative",
    },
    watermarkWrap: {
      position: "absolute",
      right: 14,
      top: 54,
      opacity: 0.08,
    },
    cardTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 14,
      gap: 10,
    },
    modeIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    modeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 5,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    modeBadgeText: {
      color: colors.accent,
      fontSize: 10.5,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    modeTitle: {
      color: colors.textPrimary,
      fontSize: 18.5,
      fontWeight: "800",
      letterSpacing: -0.2,
    },
    modeSubtitle: {
      marginTop: 4,
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      lineHeight: 18,
    },
    modeHint: {
      marginTop: 6,
      color: colors.textMuted,
      fontSize: 12.5,
      lineHeight: 18,
      fontWeight: "500",
    },
    chipsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 12,
    },
    chip: {
      paddingVertical: 4,
      paddingHorizontal: 9,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    cardFooter: {
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.rowDivider,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    footerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    footerPrompt: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    ctaPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingVertical: 7,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.primary,
    },
    ctaText: {
      color: colors.buttonText,
      fontSize: 12.5,
      fontWeight: "700",
    },
  });
