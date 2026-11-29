import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import OnboardingCarousel from "../components/onboarding/OnboardingCarousel";
import { useThemedStyles } from "../src/store/useThemeStore";

export default function OnboardingScreen() {
  const params = useLocalSearchParams();
  const authMessage = params?.authMessage;
  const [dismissedMsg, setDismissedMsg] = useState(null);
  const showBanner = Boolean(authMessage) && dismissedMsg !== authMessage;
  const styles = useThemedStyles(makeStyles);

  useEffect(() => {
    if (!authMessage) return;
    const timer = setTimeout(() => setDismissedMsg(authMessage), 2600);
    return () => clearTimeout(timer);
  }, [authMessage]);

  return (
    <View style={{ flex: 1 }}>
      <OnboardingCarousel />
      {showBanner ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{authMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    banner: {
      position: "absolute",
      top: 18,
      left: 18,
      right: 18,
      padding: 14,
      borderRadius: 20,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    bannerText: {
      color: colors.accent,
      fontWeight: "800",
    },
  });
