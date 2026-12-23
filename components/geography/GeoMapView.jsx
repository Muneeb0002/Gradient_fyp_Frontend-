import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from "@maplibre/maplibre-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const PAKISTAN_CENTER = [69.3451, 30.3753];
const PAKISTAN_ZOOM = 4.8;
const OPENFREEMAP_FALLBACK_STYLE = "https://tiles.openfreemap.org/styles/liberty";

function buildStyleUrls(mode) {
  const isDark = mode !== "light";
  const mapTilerKey = (process.env.EXPO_PUBLIC_MAPTILER_KEY || "").trim();
  const locationIqKey = (process.env.EXPO_PUBLIC_LOCATIONIQ_KEY || "").trim();
  const urls = [];

  if (mapTilerKey) {
    urls.push(
      isDark
        ? `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${mapTilerKey}`
        : `https://api.maptiler.com/maps/streets-v2/style.json?key=${mapTilerKey}`
    );
  }

  if (locationIqKey) {
    urls.push(
      isDark
        ? `https://tiles.locationiq.com/v3/dark/vector.json?key=${locationIqKey}`
        : `https://tiles.locationiq.com/v3/streets/vector.json?key=${locationIqKey}`
    );
  }

  urls.push(OPENFREEMAP_FALLBACK_STYLE);
  return urls;
}

function isValidCoord(coord) {
  return (
    coord &&
    typeof coord.latitude === "number" &&
    typeof coord.longitude === "number" &&
    Number.isFinite(coord.latitude) &&
    Number.isFinite(coord.longitude)
  );
}

function toLngLat(coord) {
  return [coord.longitude, coord.latitude];
}

function closeRing(coords) {
  if (coords.length < 3) return coords;
  const first = coords[0];
  const last = coords[coords.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) {
    return coords;
  }
  return [...coords, first];
}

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
  if (isValidCoord(feature.centerCoord)) return feature.centerCoord;
  if (!Array.isArray(feature.coords) || feature.coords.length === 0) return null;
  if (feature.renderType === "marker") {
    return isValidCoord(feature.coords[0]) ? feature.coords[0] : null;
  }

  const midIndex = Math.floor(feature.coords.length / 2);
  const candidate = feature.coords[midIndex] || feature.coords[0];
  return isValidCoord(candidate) ? candidate : null;
};

export default function GeoMapView({ rivers, onFeaturePress, selectedFeatureId }) {
  const mode = useThemeStore((s) => s.mode);
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const mapRef = useRef(null);
  const cameraRef = useRef(null);
  const [styleIndex, setStyleIndex] = useState(0);

  const safeRivers = useMemo(
    () => (Array.isArray(rivers) ? rivers : []),
    [rivers]
  );

  const styleUrls = useMemo(() => buildStyleUrls(mode), [mode]);
  const activeStyleUrl = styleUrls[Math.min(styleIndex, styleUrls.length - 1)];

  const handleStyleLoadFail = () => {
    setStyleIndex((prev) => (prev < styleUrls.length - 1 ? prev + 1 : prev));
  };

  const handlePress = (feature) => {
    if (onFeaturePress && feature) onFeaturePress(feature);
  };

  const handleSourcePress = (event) => {
    const clickedFeature = event?.nativeEvent?.features?.[0];
    const idx = clickedFeature?.properties?.featureIndex;
    if (typeof idx === "number" && safeRivers[idx]) {
      handlePress(safeRivers[idx]);
    }
  };

  const polygonGeoJson = useMemo(() => {
    const features = [];
    safeRivers.forEach((feature, index) => {
      if (feature?.renderType !== "polygon") return;
      const validCoords = Array.isArray(feature.coords)
        ? feature.coords.filter(isValidCoord).map(toLngLat)
        : [];
      if (validCoords.length < 3) return;

      const isSelected = selectedFeatureId === feature.label;
      const baseColor = feature.color || colors.accent;

      features.push({
        type: "Feature",
        id: index,
        properties: {
          featureIndex: index,
          color: baseColor,
          strokeColor: isSelected ? colors.accent : baseColor,
          isSelected,
        },
        geometry: {
          type: "Polygon",
          coordinates: [closeRing(validCoords)],
        },
      });
    });

    return { type: "FeatureCollection", features };
  }, [safeRivers, selectedFeatureId, colors.accent]);

  const lineGeoJson = useMemo(() => {
    const features = [];
    safeRivers.forEach((feature, index) => {
      if (feature?.renderType === "polygon" || feature?.renderType === "marker") {
        return;
      }
      const validCoords = Array.isArray(feature.coords)
        ? feature.coords.filter(isValidCoord).map(toLngLat)
        : [];
      if (validCoords.length < 2) return;

      const isSelected = selectedFeatureId === feature.label;
      const baseColor = feature.color || colors.accent;

      features.push({
        type: "Feature",
        id: index,
        properties: {
          featureIndex: index,
          strokeColor: isSelected ? colors.accent : baseColor,
          isSelected,
        },
        geometry: {
          type: "LineString",
          coordinates: validCoords,
        },
      });
    });

    return { type: "FeatureCollection", features };
  }, [safeRivers, selectedFeatureId, colors.accent]);

  useEffect(() => {
    if (safeRivers.length === 0) return;

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    let count = 0;

    safeRivers.forEach((feat) => {
      if (!Array.isArray(feat?.coords)) return;
      feat.coords.forEach((c) => {
        if (!isValidCoord(c)) return;
        count += 1;
        if (c.longitude < minLng) minLng = c.longitude;
        if (c.longitude > maxLng) maxLng = c.longitude;
        if (c.latitude < minLat) minLat = c.latitude;
        if (c.latitude > maxLat) maxLat = c.latitude;
      });
    });

    if (count === 0) return;

    const timer = setTimeout(() => {
      if (!cameraRef.current) return;
      if (minLng === maxLng && minLat === maxLat) {
        cameraRef.current.easeTo({
          center: [minLng, minLat],
          zoom: 7,
          duration: 500,
        });
      } else {
        cameraRef.current.fitBounds([minLng, minLat, maxLng, maxLat], {
          padding: { top: 44, right: 44, bottom: 44, left: 44 },
          duration: 500,
        });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [safeRivers]);

  return (
    <Map
      ref={mapRef}
      style={styles.map}
      mapStyle={activeStyleUrl}
      androidView="texture"
      compass={false}
      logo={false}
      onDidFailLoadingMap={handleStyleLoadFail}
    >
      <Camera
        ref={cameraRef}
        initialViewState={{
          center: PAKISTAN_CENTER,
          zoom: PAKISTAN_ZOOM,
        }}
      />

      {polygonGeoJson.features.length > 0 ? (
        <GeoJSONSource
          id="geo-polygons"
          data={polygonGeoJson}
          onPress={handleSourcePress}
        >
          <Layer
            id="geo-polygons-fill"
            type="fill"
            paint={{
              "fill-color": ["get", "color"],
              "fill-opacity": ["case", ["get", "isSelected"], 0.45, 0.27],
            }}
          />
          <Layer
            id="geo-polygons-outline"
            type="line"
            paint={{
              "line-color": ["get", "strokeColor"],
              "line-width": ["case", ["get", "isSelected"], 3, 2],
            }}
          />
        </GeoJSONSource>
      ) : null}

      {lineGeoJson.features.length > 0 ? (
        <GeoJSONSource
          id="geo-lines"
          data={lineGeoJson}
          onPress={handleSourcePress}
        >
          <Layer
            id="geo-lines-stroke"
            type="line"
            layout={{
              "line-cap": "round",
              "line-join": "round",
            }}
            paint={{
              "line-color": ["get", "strokeColor"],
              "line-width": ["case", ["get", "isSelected"], 5, 3.5],
            }}
          />
        </GeoJSONSource>
      ) : null}

      {safeRivers.map((feature, index) => {
        const labelCoord = getLabelCoord(feature);
        if (!labelCoord) return null;

        const isSelected = selectedFeatureId === feature.label;
        const markerId = `marker-${index}-${feature.label}-${isSelected ? "sel" : "idle"}`;

        return (
          <Marker
            key={markerId}
            id={markerId}
            lngLat={toLngLat(labelCoord)}
            anchor="center"
            onPress={() => handlePress(feature)}
          >
            <FeatureLabel feature={feature} isSelected={isSelected} />
          </Marker>
        );
      })}
    </Map>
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
