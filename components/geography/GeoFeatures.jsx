import { StyleSheet, Text, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const TYPE_COLORS = {
  point: "#f43f5e",
  region: "#3b82f6",
  river: "#06b6d4",
  route: "#a855f7",
};

export default function GeoFeatures({ data }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const features = Array.isArray(data) ? data : [];

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>AI Analysis</Text>

      {features.length === 0 ? (
        <Text style={{ color: colors.textMuted }}>No features found</Text>
      ) : (
        features.map((item, index) => {
          const typeColor = TYPE_COLORS[item.type] || colors.accent;
          const dataCount = Array.isArray(item.data) ? item.data.length : 0;

          return (
            <View key={index} style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: item.color || typeColor }]} />
                <Text style={styles.label}>{item.label}</Text>
                <View style={[styles.badge, { backgroundColor: typeColor + "24", borderColor: typeColor }]}>
                  <Text style={[styles.badgeText, { color: typeColor }]}>{item.type}</Text>
                </View>
              </View>

              {item.facts ? (
                <Text style={styles.facts}>{item.facts}</Text>
              ) : null}

              {dataCount > 0 && (
                <Text style={styles.dataCount}>
                  📊 {dataCount} data point{dataCount > 1 ? "s" : ""}
                </Text>
              )}
            </View>
          );
        })
      )}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      padding: 16,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    heading: {
      color: colors.accent,
      fontWeight: "700",
      fontSize: 14,
      marginBottom: 12,
    },
    card: {
      marginBottom: 14,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 6,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    label: {
      color: colors.textPrimary,
      fontWeight: "700",
      fontSize: 14,
      flex: 1,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
      borderWidth: 1,
    },
    badgeText: {
      fontSize: 10,
      fontWeight: "700",
      textTransform: "uppercase",
    },
    facts: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginLeft: 18,
    },
    dataCount: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 6,
      marginLeft: 18,
    },
  });
