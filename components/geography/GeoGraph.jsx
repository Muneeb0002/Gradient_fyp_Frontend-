import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function GeoGraph({ data }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const features = Array.isArray(data) ? data : [];

  if (features.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Graph Analysis</Text>
        <Text style={{ color: colors.textMuted, marginTop: 8 }}>
          No graph data available.
        </Text>
      </View>
    );
  }

  const vals = features.map((f) => (Array.isArray(f.data) ? f.data.length : 1));
  const maxVal = Math.max(...vals, 1);

  const BAR_WIDTH = 40;
  const BAR_MAX_HEIGHT = 160;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Feature Distribution</Text>
      <Text style={styles.subtitle}>Data points per feature</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chartScroll}
      >
        {features.map((item, idx) => {
          const val = vals[idx];
          const barH = Math.max((val / maxVal) * BAR_MAX_HEIGHT, 4);
          const barColor = item.color || colors.accent;

          return (
            <View key={idx} style={[styles.barGroup, { width: BAR_WIDTH + 16 }]}>
              <Text style={styles.valText}>{val}</Text>

              <View style={[styles.barTrack, { height: BAR_MAX_HEIGHT }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barH,
                      width: BAR_WIDTH,
                      backgroundColor: barColor,
                    },
                  ]}
                />
              </View>

              <Text style={styles.xLabel} numberOfLines={2}>
                {item.label || ""}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.legendContainer}>
        {features.map((item, idx) => (
          <View key={idx} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: item.color || colors.accent },
              ]}
            />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>

      {features.some((f) => f.facts) && (
        <View style={styles.factsContainer}>
          {features.map((item, idx) =>
            item.facts ? (
              <View key={idx} style={styles.factRow}>
                <View
                  style={[
                    styles.factDot,
                    { backgroundColor: item.color || colors.accent },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.factLabel}>{item.label}</Text>
                  <Text style={styles.factText}>{item.facts}</Text>
                </View>
              </View>
            ) : null
          )}
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      padding: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      marginBottom: 4,
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginBottom: 16,
    },
    chartScroll: {
      flexDirection: "row",
      alignItems: "flex-end",
      paddingBottom: 8,
      paddingHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    barGroup: {
      alignItems: "center",
      marginHorizontal: 4,
    },
    valText: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: "700",
      marginBottom: 4,
    },
    barTrack: {
      justifyContent: "flex-end",
      alignItems: "center",
    },
    bar: {
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
    },
    xLabel: {
      color: colors.textSecondary,
      fontSize: 9,
      fontWeight: "600",
      textAlign: "center",
      marginTop: 6,
      flexWrap: "wrap",
    },
    legendContainer: {
      marginTop: 16,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 3,
    },
    legendText: {
      color: colors.textMuted,
      fontSize: 11,
    },
    factsContainer: {
      marginTop: 16,
      gap: 10,
    },
    factRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },
    factDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginTop: 4,
    },
    factLabel: {
      color: colors.textPrimary,
      fontWeight: "700",
      fontSize: 13,
    },
    factText: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },
  });
