import { Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function TabIcon({ name, library, focused, color }) {
  if (library === "ionic") {
    return (
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={focused ? name : name + "-outline"} size={24} color={color} />
      </View>
    );
  }
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <MaterialCommunityIcons
        name={focused ? name : name + "-outline"}
        size={24}
        color={color}
      />
    </View>
  );
}

export default function TabLayout() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const haptic = () =>
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.label,
        safeAreaInsets: { bottom: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="home-variant" library="mci" focused={focused} color={color} />
          ),
        }}
        listeners={{ tabPress: haptic }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          title: "Library",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="book-open-variant" library="mci" focused={focused} color={color} />
          ),
        }}
        listeners={{ tabPress: haptic }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="chart-timeline-variant" library="mci" focused={focused} color={color} />
          ),
        }}
        listeners={{ tabPress: haptic }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="settings" library="ionic" focused={focused} color={color} />
          ),
        }}
        listeners={{ tabPress: haptic }}
      />
    </Tabs>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: colors.tabBarBg,
      position: "absolute",
      bottom: Platform.OS === "ios" ? 24 : 16,
      left: 16,
      right: 16,
      height: 64,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.tabBarBorder,
      elevation: 12,
      shadowColor: colors.tabBarShadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      paddingTop: 8,
      paddingBottom: 8,
    },
    label: {
      fontSize: 11,
      fontWeight: "700",
      marginBottom: 4,
    },
  });
