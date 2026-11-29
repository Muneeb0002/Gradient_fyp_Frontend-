import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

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
          <ScreenHeader
            onBack={() => router.back()}
            title="Geography"
            subtitle="Choose Maps, Theory, or Image mode"
            icon="earth"
          />

          <View style={styles.grid}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/geography/maps")}
            >
              <View style={styles.modeCard}>
                <LinearGradient
                  colors={[colors.accentGradientStart, colors.accentGradientEnd]}
                  style={styles.modeCardInner}
                >
                  <View style={styles.modeIconWrap}>
                    <MaterialCommunityIcons name="map-outline" size={32} color={colors.accent} />
                  </View>
                  <View style={styles.modeBadge}>
                    <Text style={styles.modeBadgeText}>Interactive</Text>
                  </View>
                  <Text style={styles.modeTitle}>Maps</Text>
                  <Text style={styles.modeSubtitle}>GIS map + layers for O Level</Text>
                  <Text style={styles.modeHint}>
                    Search themes like rivers, crops, or infrastructure — same flow as before.
                  </Text>
                </LinearGradient>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/geography/theory")}
            >
              <View style={styles.modeCard}>
                <LinearGradient
                  colors={[colors.accentGradientStart, colors.accentGradientEnd]}
                  style={styles.modeCardInner}
                >
                  <View style={styles.modeIconWrap}>
                    <MaterialCommunityIcons name="book-open-variant" size={32} color={colors.accent} />
                  </View>
                  <View style={styles.modeBadge}>
                    <Text style={styles.modeBadgeText}>Recommended</Text>
                  </View>
                  <Text style={styles.modeTitle}>Theory</Text>
                  <Text style={styles.modeSubtitle}>Examiner-style structure</Text>
                  <Text style={styles.modeHint}>Best for text questions and long geography answers.</Text>
                </LinearGradient>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/geography/image")}
            >
              <View style={styles.modeCard}>
                <LinearGradient
                  colors={[colors.accentGradientStart, colors.accentGradientEnd]}
                  style={styles.modeCardInner}
                >
                  <View style={styles.modeIconWrap}>
                    <MaterialCommunityIcons name="image-search-outline" size={32} color={colors.accent} />
                  </View>
                  <View style={styles.modeBadge}>
                    <Text style={styles.modeBadgeText}>Source-based</Text>
                  </View>
                  <Text style={styles.modeTitle}>Image</Text>
                  <Text style={styles.modeSubtitle}>Upload sources for visual analysis</Text>
                  <Text style={styles.modeHint}>
                    Use when the paper has maps, cartoons, diagrams, or photos.
                  </Text>
                </LinearGradient>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 22,
      paddingBottom: 48,
      paddingTop: 8,
    },
    grid: {
      flexDirection: "column",
      gap: 14,
      marginTop: 10,
      width: "100%",
      alignSelf: "stretch",
    },
    modeCard: {
      width: "100%",
      alignSelf: "stretch",
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
    },
    modeCardInner: {
      width: "100%",
      padding: 18,
      height: 220,
      justifyContent: "space-between",
    },
    modeIconWrap: {
      width: 54,
      height: 54,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    modeBadge: {
      alignSelf: "flex-start",
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginBottom: 8,
    },
    modeBadgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    modeTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "900",
    },
    modeSubtitle: {
      marginTop: 6,
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      lineHeight: 18,
    },
    modeHint: {
      marginTop: 8,
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      fontWeight: "600",
      minHeight: 40,
    },
  });
