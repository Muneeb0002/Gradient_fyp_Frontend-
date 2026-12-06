import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../components/shared/AppDecor";
import { ONBOARDING_SLIDES } from "../constants/onboardingSlides";
import { useThemeStore, useThemedStyles } from "../src/store/useThemeStore";

const SLIDE_BADGES = {
  welcome: { icon: "check-decagram-outline", label: "O-Level AI" },
  subjects: { icon: "layers-outline", label: "4 Core Subjects" },
  answers: { icon: "star-four-points-outline", label: "Examiner-Ready" },
  start: { icon: "lightning-bolt-outline", label: "Smart Practice" },
};

const AUTO_ADVANCE_MS = 4200;

export default function WelcomeScreen() {
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isCompact = screenHeight < 720;
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const listRef = useRef(null);
  const isDraggingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleGetStarted = useCallback(() => {
    router.push("/auth/login");
  }, [router]);

  const scrollToSlide = useCallback(
    (nextIdx) => {
      listRef.current?.scrollToOffset({
        offset: nextIdx * screenWidth,
        animated: true,
      });
      setActiveIndex(nextIdx);
    },
    [screenWidth]
  );

  const handleScroll = useCallback(
    (e) => {
      if (!screenWidth) return;
      const idx = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
      if (idx >= 0 && idx < ONBOARDING_SLIDES.length) {
        setActiveIndex((prev) => (prev === idx ? prev : idx));
      }
    },
    [screenWidth]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (isDraggingRef.current || !screenWidth) return;
      setActiveIndex((prev) => {
        const next = (prev + 1) % ONBOARDING_SLIDES.length;
        listRef.current?.scrollToOffset({
          offset: next * screenWidth,
          animated: true,
        });
        return next;
      });
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(interval);
  }, [screenWidth]);

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={styles.gradient}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe}>
        <View style={styles.carouselWrap}>
          <FlatList
            ref={listRef}
            data={ONBOARDING_SLIDES}
            keyExtractor={(item) => item.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces={false}
            decelerationRate="fast"
            onScroll={handleScroll}
            scrollEventThrottle={16}
            onScrollBeginDrag={() => {
              isDraggingRef.current = true;
            }}
            onMomentumScrollEnd={(e) => {
              isDraggingRef.current = false;
              handleScroll(e);
            }}
            onScrollEndDrag={() => {
              isDraggingRef.current = false;
            }}
            getItemLayout={(_, i) => ({
              length: screenWidth,
              offset: screenWidth * i,
              index: i,
            })}
            renderItem={({ item }) => {
              const badge = SLIDE_BADGES[item.key] || SLIDE_BADGES.welcome;

              return (
                <View style={[styles.slide, { width: screenWidth }]}>
                  <View style={styles.heroWrap}>
                    <View
                      style={[
                        styles.heroArch,
                        isCompact && styles.heroArchCompact,
                      ]}
                    >
                      <View
                        style={[
                          styles.heroCard,
                          isCompact && styles.heroCardCompact,
                        ]}
                      >
                        <View
                          style={[
                            styles.heroIconInner,
                            isCompact && styles.heroIconInnerCompact,
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={item.icon}
                            size={isCompact ? 44 : 52}
                            color={colors.accent}
                          />
                        </View>
                      </View>

                      <View style={styles.badgePill}>
                        <MaterialCommunityIcons
                          name={badge.icon}
                          size={14}
                          color={colors.accent}
                        />
                        <Text style={styles.badgeText}>{badge.label}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.textBlock}>
                    <Text
                      style={[
                        styles.title,
                        isCompact && styles.titleCompact,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.subtitle,
                        isCompact && styles.subtitleCompact,
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.dotsRow}>
            {ONBOARDING_SLIDES.map((slide, i) => {
              const isActive = i === activeIndex;
              return (
                <Pressable
                  key={slide.key}
                  onPress={() => scrollToSlide(i)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Go to slide ${i + 1}`}
                >
                  <View
                    style={[
                      styles.dot,
                      isActive ? styles.dotActive : styles.dotInactive,
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={handleGetStarted}
            style={styles.ctaOuter}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Pressable
            onPress={handleGetStarted}
            hitSlop={12}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    gradient: {
      flex: 1,
    },
    safe: {
      flex: 1,
      justifyContent: "space-between",
    },
    carouselWrap: {
      flex: 1,
    },
    slide: {
      flex: 1,
      paddingHorizontal: 32,
      justifyContent: "center",
    },
    heroWrap: {
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 32,
    },
    heroArch: {
      width: 236,
      height: 208,
      borderTopLeftRadius: 110,
      borderTopRightRadius: 36,
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.cardBorderSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    heroArchCompact: {
      width: 200,
      height: 176,
    },
    heroCard: {
      width: 136,
      height: 136,
      borderRadius: 38,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      ...Platform.select({
        ios: {
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.18,
          shadowRadius: 18,
        },
        android: { elevation: 6 },
      }),
    },
    heroCardCompact: {
      width: 116,
      height: 116,
      borderRadius: 32,
    },
    heroIconInner: {
      width: 94,
      height: 94,
      borderRadius: 26,
      backgroundColor: colors.accentSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    heroIconInnerCompact: {
      width: 80,
      height: 80,
      borderRadius: 22,
    },
    badgePill: {
      position: "absolute",
      top: 12,
      right: -10,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 8,
        },
        android: { elevation: 3 },
      }),
    },
    badgeText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    textBlock: {
      width: "100%",
    },
    title: {
      fontSize: 28,
      lineHeight: 36,
      fontWeight: "800",
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    titleCompact: {
      fontSize: 24,
      lineHeight: 31,
    },
    subtitle: {
      marginTop: 12,
      fontSize: 15.5,
      lineHeight: 23,
      color: colors.textSecondary,
    },
    subtitleCompact: {
      fontSize: 14.5,
      lineHeight: 21,
    },
    footer: {
      paddingHorizontal: 28,
      paddingTop: 8,
      paddingBottom: 16,
    },
    dotsRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginBottom: 24,
    },
    dot: {
      height: 10,
    },
    dotActive: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.accent,
    },
    dotInactive: {
      width: 9,
      height: 9,
      borderRadius: 4.5,
      backgroundColor: colors.inputBorder,
      opacity: 0.55,
    },
    ctaOuter: {
      borderRadius: 999,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
        },
        android: { elevation: 5 },
      }),
    },
    ctaGradient: {
      height: 56,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    ctaText: {
      color: colors.buttonText,
      fontSize: 17,
      fontWeight: "700",
      letterSpacing: 0.3,
    },
    skipBtn: {
      alignSelf: "center",
      marginTop: 16,
      paddingVertical: 6,
      paddingHorizontal: 16,
    },
    skipText: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: "600",
    },
  });
