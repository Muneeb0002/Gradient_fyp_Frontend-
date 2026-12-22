import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { useToastStore } from "../../src/store/useToastStore";

function getToastMeta(type, colors) {
  if (type === "error") {
    return {
      icon: "alert-circle-outline",
      accentColor: colors.danger,
      softColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    };
  }
  if (type === "success") {
    return {
      icon: "check-circle-outline",
      accentColor: colors.accent,
      softColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    };
  }
  return {
    icon: "information-outline",
    accentColor: colors.accent,
    softColor: colors.accentSoft,
    borderColor: colors.accentBorder,
  };
}

/**
 * Reusable props-based toast notification component.
 */
export default function AppToast({
  visible,
  type = "info",
  title = "",
  message = "",
  onHide,
}) {
  const insets = useSafeAreaInsets();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [anim] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    Animated.spring(anim, {
      toValue: visible ? 1 : 0,
      useNativeDriver: true,
      damping: 18,
      stiffness: 220,
      mass: 0.8,
    }).start();
  }, [visible, anim]);

  const hasContent = Boolean(title || message);
  const meta = getToastMeta(type, colors);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-96, 0],
  });

  if (!hasContent && !visible) return null;

  return (
    <View
      pointerEvents={visible ? "box-none" : "none"}
      style={[
        styles.overlay,
        { top: Math.max(insets.top, 12) + 8 },
      ]}
    >
      <Animated.View
        pointerEvents={visible ? "auto" : "none"}
        style={[
          styles.cardWrap,
          {
            opacity: anim,
            transform: [{ translateY }],
          },
        ]}
      >
        <Pressable
          onPress={onHide}
          style={[
            styles.card,
            { borderColor: meta.borderColor },
          ]}
        >
          <View
            style={[
              styles.accentBar,
              { backgroundColor: meta.accentColor },
            ]}
          />
          <View style={styles.contentRow}>
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: meta.softColor,
                  borderColor: meta.borderColor,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={meta.icon}
                size={20}
                color={meta.accentColor}
              />
            </View>

            <View style={styles.textWrap}>
              {title ? (
                <Text style={styles.title} numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
              {message ? (
                <Text style={styles.message} numberOfLines={3}>
                  {message}
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={onHide}
              hitSlop={10}
              style={styles.closeBtn}
            >
              <MaterialCommunityIcons
                name="close"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

/**
 * Global toast host connected to useToastStore — mounted once in root layout.
 */
export function GlobalToast() {
  const visible = useToastStore((s) => s.visible);
  const type = useToastStore((s) => s.type);
  const title = useToastStore((s) => s.title);
  const message = useToastStore((s) => s.message);
  const hideToast = useToastStore((s) => s.hideToast);

  return (
    <AppToast
      visible={visible}
      type={type}
      title={title}
      message={message}
      onHide={hideToast}
    />
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    overlay: {
      position: "absolute",
      left: 16,
      right: 16,
      zIndex: 9999,
      elevation: 20,
      alignItems: "center",
    },
    cardWrap: {
      width: "100%",
      maxWidth: 460,
      borderRadius: 16,
      backgroundColor: colors.surface,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.16,
          shadowRadius: 14,
        },
        android: {
          elevation: 8,
        },
      }),
    },
    card: {
      flexDirection: "row",
      alignItems: "stretch",
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      overflow: "hidden",
    },
    accentBar: {
      width: 4,
    },
    contentRow: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingVertical: 12,
      paddingHorizontal: 13,
    },
    iconWrap: {
      width: 34,
      height: 34,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    textWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "800",
      marginBottom: 2,
    },
    message: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: "500",
    },
    closeBtn: {
      padding: 2,
      alignItems: "center",
      justifyContent: "center",
    },
  });
