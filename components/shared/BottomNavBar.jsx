import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { usePathname, useRouter, useSegments } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const HIDDEN_ROOT_SEGMENTS = new Set(["welcome", "onboarding", "auth"]);

const NAV_ITEMS = [
  {
    key: "home",
    label: "Home",
    route: "/(tabs)",
    icon: "home-variant",
    library: "mci",
  },
  {
    key: "resources",
    label: "Library",
    route: "/(tabs)/resources",
    icon: "book-open-variant",
    library: "mci",
  },
  {
    key: "progress",
    label: "Progress",
    route: "/(tabs)/progress",
    icon: "chart-timeline-variant",
    library: "mci",
    noOutline: true,
  },
  {
    key: "settings",
    label: "Settings",
    route: "/(tabs)/settings",
    icon: "settings",
    library: "ionic",
  },
];

function NavIcon({ name, library, focused, color, noOutline }) {
  const iconName = focused || noOutline ? name : `${name}-outline`;
  if (library === "ionic") {
    return <Ionicons name={iconName} size={22} color={color} />;
  }
  return <MaterialCommunityIcons name={iconName} size={22} color={color} />;
}

export default function BottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  if (segments.length === 0 || HIDDEN_ROOT_SEGMENTS.has(segments[0])) {
    return null;
  }

  const getIsFocused = (key) => {
    if (key === "home") {
      return segments[0] === "(tabs)" && (segments.length === 1 || segments[1] === "index");
    }
    if (key === "resources") {
      return pathname === "/resources";
    }
    if (key === "progress") {
      return pathname === "/progress" || segments[0] === "assessments";
    }
    if (key === "settings") {
      return pathname === "/settings" || segments[0]?.startsWith("settings");
    }
    return false;
  };

  const handlePress = (item) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.replace(item.route);
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        const focused = getIsFocused(item.key);
        const color = focused ? colors.accent : colors.textMuted;
        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.75}
            onPress={() => handlePress(item)}
            style={styles.tabButton}
          >
            <NavIcon
              name={item.icon}
              library={item.library}
              focused={focused}
              color={color}
              noOutline={item.noOutline}
            />
            <Text style={[styles.label, { color }]} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      backgroundColor: colors.tabBarBg,
      borderTopWidth: 1,
      borderTopColor: colors.tabBarBorder,
      paddingTop: 8,
      elevation: 12,
      shadowColor: colors.tabBarShadow,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.12,
      shadowRadius: 10,
    },
    tabButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 3,
      paddingVertical: 2,
    },
    label: {
      fontSize: 11,
      fontWeight: "700",
    },
  });
