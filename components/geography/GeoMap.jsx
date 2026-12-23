import { StyleSheet, Text, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import GeoMapView from "./GeoMapView";

const toLatLng = (coord) => {
  if (!coord) return null;

  if (Array.isArray(coord)) {
    const lat = parseFloat(coord[0]);
    const lng = parseFloat(coord[1]);
    if (isNaN(lat) || isNaN(lng)) return null;
    return { latitude: lat, longitude: lng };
  }

  if (typeof coord === "object") {
    const lat = parseFloat(coord.latitude ?? coord.lat);
    const lng = parseFloat(coord.longitude ?? coord.lng);
    if (isNaN(lat) || isNaN(lng)) return null;
    return { latitude: lat, longitude: lng };
  }

  return null;
};

export default function GeoMap({ data }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const features = Array.isArray(data) ? data : [];

  const mapObjects = features.map((feat) => {
    const coords = (feat.data || []).flatMap((pt) => {
      if (pt?.coordinates && Array.isArray(pt.coordinates)) {
        return pt.coordinates.map(toLatLng).filter(Boolean);
      }
      const direct = toLatLng(pt);
      return direct ? [direct] : [];
    });

    return {
      label: feat.label || "Unknown",
      color: feat.color || colors.accent,
      coords,
      facts: feat.facts || "",
    };
  });

  const validMapObjects = mapObjects.filter((obj) => obj.coords.length >= 1);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Map Analysis</Text>

      {validMapObjects.length > 0 ? (
        <View style={styles.mapWrap}>
          <GeoMapView
            rivers={validMapObjects}
            onFeaturePress={() => {}}
            selectedFeatureId={null}
          />
        </View>
      ) : (
        <Text style={styles.empty}>No map data available.</Text>
      )}

      {validMapObjects.map((obj, i) => (
        <View key={i} style={styles.item}>
          <Text style={styles.itemTitle}>📍 {obj.label}</Text>
          {obj.facts ? (
            <Text style={styles.itemFacts}>{obj.facts}</Text>
          ) : null}
        </View>
      ))}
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
      marginBottom: 8,
    },
    mapWrap: {
      height: 280,
      borderRadius: 10,
      overflow: "hidden",
    },
    empty: {
      color: colors.textMuted,
      marginTop: 10,
    },
    item: {
      marginTop: 12,
    },
    itemTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "bold",
    },
    itemFacts: {
      color: colors.textSecondary,
      marginTop: 4,
    },
  });
