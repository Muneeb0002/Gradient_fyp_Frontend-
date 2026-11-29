import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Typography from "../../constants/Typography";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const CARD_HEIGHT = 108;

export default function StatGrid({ items, columns = 2 }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const isFour = columns === 4;

  return (
    <View style={[styles.grid, isFour && styles.gridFour]}>
      {items.map((item) => (
        <View
          key={item.id}
          style={[
            styles.card,
            isFour ? styles.cardFour : styles.cardTwo,
          ]}
        >
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name={item.icon}
              size={22}
              color={colors.accent}
            />
          </View>
          <Text style={styles.value} numberOfLines={1}>
            {item.value}
          </Text>
          <Text style={styles.label} numberOfLines={2}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 12,
    },
    gridFour: {
      rowGap: 10,
    },
    card: {
      borderRadius: 18,
      padding: 14,
      height: CARD_HEIGHT,
      justifyContent: "space-between",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardTwo: {
      width: "48%",
    },
    cardFour: {
      width: "48%",
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
    },
    value: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "800",
    },
    label: {
      color: colors.textMuted,
      ...Typography.caption,
      fontWeight: "600",
      textTransform: "none",
      letterSpacing: 0,
      fontSize: 11,
      lineHeight: 14,
    },
  });
