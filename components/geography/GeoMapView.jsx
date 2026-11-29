import { useEffect, useRef } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polygon, Polyline, UrlTile } from "react-native-maps";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function FeatureLabel({ feature, isSelected }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const accentColor = feature.color || colors.accent;

  return (
    <View
      style={[
        styles.labelContainer,
        {
          borderColor: isSelected ? colors.accent : colors.cardBorder,
          backgroundColor: isSelected ? colors.surfaceAlt : colors.surface,
        },
        isSelected && styles.selectedLabelContainer,
      ]}
    >
      <View
        style={[
          styles.labelIndicatorDot,
          { backgroundColor: isSelected ? colors.accent : accentColor },
        ]}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.labelText,
          { color: isSelected ? colors.accent : colors.textPrimary },
          isSelected && { fontWeight: "800", fontSize: 9.5 },
        ]}
      >
        {feature.label}
      </Text>
    </View>
  );
}

const getLabelCoord = (feature) => {
  if (feature.centerCoord) return feature.centerCoord;
  if (!feature.coords || feature.coords.length === 0) return null;
  if (feature.renderType === "marker") return feature.coords[0];

  const midIndex = Math.floor(feature.coords.length / 2);
  return feature.coords[midIndex] || feature.coords[0];
};

export default function GeoMapView({ rivers, onFeaturePress, selectedFeatureId }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const mapRef = useRef(null);

  const handlePress = (feature) => {
    if (onFeaturePress) onFeaturePress(feature);
  };

  useEffect(() => {
    if (!rivers || rivers.length === 0 || !mapRef.current) return;

    const allCoords = [];
    rivers.forEach((feat) => {
      if (feat.coords && Array.isArray(feat.coords)) {
        feat.coords.forEach((c) => {
          if (c && typeof c.latitude === "number" && typeof c.longitude === "number") {
            allCoords.push(c);
          }
        });
      }
    });

    if (allCoords.length > 0) {
      const timer = setTimeout(() => {
        mapRef.current?.fitToCoordinates(allCoords, {
          edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
          animated: true,
        });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [rivers]);

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      mapType={Platform.OS === "android" ? "none" : "standard"}
      initialRegion={{
        latitude: 30.3753,
        longitude: 69.3451,
        latitudeDelta: 8.5,
        longitudeDelta: 8.5,
      }}
    >
      <UrlTile
        urlTemplate="https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        maximumZ={19}
        flipY={false}
        zIndex={-1}
      />
      {rivers.map((feature, index) => {
        const isSelected = selectedFeatureId === feature.label;
        const key = `feature-${feature.label}-${index}`;
        const labelCoord = getLabelCoord(feature);

        if (feature.renderType === "polygon" && feature.coords?.length >= 3) {
          const fill = (feature.color || colors.accent) + "44";
          return (
            <View key={key}>
              <Polygon
                coordinates={feature.coords}
                strokeColor={isSelected ? colors.accent : feature.color || colors.accent}
                fillColor={fill}
                strokeWidth={isSelected ? 3 : 2}
                tappable
                onPress={() => handlePress(feature)}
              />
              {labelCoord ? (
                <Marker
                  coordinate={labelCoord}
                  tappable
                  onPress={() => handlePress(feature)}
                >
                  <FeatureLabel feature={feature} isSelected={isSelected} />
                </Marker>
              ) : null}
            </View>
          );
        }

        if (feature.renderType === "marker" && feature.coords?.length > 0) {
          return (
            <Marker
              key={key}
              coordinate={feature.coords[0]}
              tappable
              onPress={() => handlePress(feature)}
            >
              <FeatureLabel feature={feature} isSelected={isSelected} />
            </Marker>
          );
        }

        if (!feature.coords?.length) return null;

        return (
          <View key={key}>
            <Polyline
              coordinates={feature.coords}
              strokeColor={isSelected ? colors.accent : feature.color}
              strokeWidth={isSelected ? 5 : 3.5}
              tappable
              onPress={() => handlePress(feature)}
            />
            {labelCoord ? (
              <Marker
                coordinate={labelCoord}
                tappable
                onPress={() => handlePress(feature)}
              >
                <FeatureLabel feature={feature} isSelected={isSelected} />
              </Marker>
            ) : null}
          </View>
        );
      })}
    </MapView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    map: {
      width: "100%",
      height: "100%",
    },
    labelContainer: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 3.5,
      paddingHorizontal: 7,
      borderRadius: 8,
      borderWidth: 1,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3,
        },
        android: {
          elevation: 4,
        },
      }),
    },
    selectedLabelContainer: {
      borderColor: colors.accent,
      borderWidth: 1.5,
      transform: [{ scale: 1.08 }],
      ...Platform.select({
        android: {
          elevation: 6,
        },
      }),
    },
    labelIndicatorDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 5,
    },
    labelText: {
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 0.2,
      includeFontPadding: false,
    },
  });
