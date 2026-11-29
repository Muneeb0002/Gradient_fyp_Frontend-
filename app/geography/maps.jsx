import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GeoAnswerCard from "../../components/geography/GeoAnswerCard";
import GeoFeatureModal from "../../components/geography/GeoFeatureModal";
import GeoInput from "../../components/geography/GeoInput";
import GeoMapView from "../../components/geography/GeoMapView";
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import ScreenHeader from "../../components/shared/ScreenHeader";
import SectionCard from "../../components/shared/SectionCard";
import Typography from "../../constants/Typography";
import { parseGeoSyllabusSections } from "../../lib/parseGeoExplanation";
import { geographyTheoryDataApi } from "../../src/geographyApi/geographyTheoryDataApi";
import useMapQuery from "../../src/hooks/useGeographyMapQuery.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function GeographyMapsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [searchQuery, setSearchQuery] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(true);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [featureSections, setFeatureSections] = useState([]);
  const [isFeatureLoading, setIsFeatureLoading] = useState(false);
  const autoOpenedRef = useRef(false);

  const {
    data: apiResponse,
    isLoading,
    isError,
    error,
  } = useMapQuery(searchQuery);

  const VALID_QUERIES = [
    "Province", "Crops", "Livestock", "Fruits", "Forests", "Energy",
    "Mineral", "Rivers", "Barrages", "Ports", "Infrastructure", "Landforms",
    "Rain systems", "Airports", "Dryports", "Sea ports", "Dams",
    "Major Industries", "Energy pipelines", "Population", "Mountain ranges",
    "Deserts", "Plateaus", "Mountain passes", "Glaciers", "Canals",
    "Fish farms", "Drought areas", "Industrial zones",
  ];

  const normalizeQuery = (input) => {
    const cleaned = input.trim().toLowerCase();
    const match = VALID_QUERIES.find((q) => q.toLowerCase() === cleaned);
    return match || input.trim();
  };

  const handleSubmit = (input) => {
    if (input?.text) {
      const normalized = normalizeQuery(input.text);
      setSearchQuery(normalized);
      setShowResult(true);
      setSelectedFeature(null);
      setFeatureSections([]);
      autoOpenedRef.current = false;
    }
  };

  const formatCoord = (coord) => ({ latitude: coord[0], longitude: coord[1] });

  const expandToPolygon = useCallback((rawCoords) => {
    if (!rawCoords || rawCoords.length === 0) return [];

    if (rawCoords.length >= 3) {
      return rawCoords.map(formatCoord);
    }

    if (rawCoords.length === 1) {
      const [lat, lng] = rawCoords[0];
      const delta = 0.1;
      return [
        { latitude: lat - delta, longitude: lng - delta },
        { latitude: lat + delta, longitude: lng - delta },
        { latitude: lat + delta, longitude: lng + delta },
        { latitude: lat - delta, longitude: lng + delta },
      ];
    }

    const lats = rawCoords.map((c) => c[0]);
    const lngs = rawCoords.map((c) => c[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    return [
      { latitude: minLat, longitude: minLng },
      { latitude: maxLat, longitude: minLng },
      { latitude: maxLat, longitude: maxLng },
      { latitude: minLat, longitude: maxLng },
    ];
  }, []);

  const getCenterCoord = (rawCoords) => {
    if (!rawCoords || rawCoords.length === 0) return null;
    const lats = rawCoords.map((c) => c[0]);
    const lngs = rawCoords.map((c) => c[1]);
    return {
      latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
      longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    };
  };

  const formattedFeatures = useMemo(
    () => [
      ...(apiResponse?.points?.map((point) => ({
        label: point.label,
        color: point.color || colors.accent,
        coords: point.data.map((p) => formatCoord(p.coordinates ?? p)),
        renderType: "marker",
        facts: point.facts || "",
        description: point.description || "",
        rawCoordinates: point.data.map((p) => p.coordinates ?? p),
        icon: point.icon,
        popup_sections: point.popup_sections || [],
      })) || []),

      ...(apiResponse?.paths?.map((path) => ({
        label: path.label,
        color: path.color || colors.accent,
        coords: path.data.map((coord) => formatCoord(coord)),
        renderType: "polyline",
        facts: path.facts || path.description || "",
        description: path.description || "",
        rawCoordinates: path.data,
        popup_sections: path.popup_sections || [],
      })) || []),

      ...(apiResponse?.regions?.map((region) => {
        const allRawCoords = region.data.flatMap((r) => r.coordinates || []);
        const regionDescription = region.data[0]?.description || "";
        const polygonCoords = expandToPolygon(allRawCoords);

        return {
          label: region.label,
          color: region.color || colors.accent,
          coords: polygonCoords,
          renderType: "polygon",
          facts: region.facts || "",
          description: regionDescription,
          rawCoordinates: allRawCoords,
          centerCoord: getCenterCoord(allRawCoords),
          popup_sections: region.popup_sections || [],
        };
      }) || []),
    ],
    [apiResponse, colors.accent, expandToPolygon]
  );

  const hasPopupSections = (sections) =>
    Array.isArray(sections) &&
    sections.filter((s) => s?.body?.trim()).length >= 2;

  const handleFeaturePress = useCallback(
    async (feature) => {
      if (!feature) return;

      setSelectedFeature(feature);
      setFeatureSections([]);
      setIsFeatureLoading(true);

      if (hasPopupSections(feature.popup_sections)) {
        setFeatureSections(feature.popup_sections);
        setIsFeatureLoading(false);
        return;
      }

      const fallbackSections = apiResponse?.explanation
        ? parseGeoSyllabusSections(apiResponse.explanation)
        : [];

      try {
        const prompt = `You are a Cambridge O Level Geography (2217/2059) tutor. Write ONLY about "${feature.label}" in Pakistan. Do not mention other rivers, provinces, or features.

Structure exactly as four parts, written as a proper exam-style answer worth 4 marks (1 mark per point). Start the detailed explanation immediately after the number without any header or prefix:
[1] [Detailed Cambridge-style statement explaining physical & geographical features]
[2] [Detailed Cambridge-style statement explaining climate, soil & resources]
[3] [Detailed Cambridge-style statement explaining agricultural & economic significance]
[4] [Detailed Cambridge-style statement explaining key challenges & examiner wisdom]`;

        const response = await geographyTheoryDataApi({ query: prompt, marks: 4 });
        const answer = response?.data?.explanation;
        const parsed = answer ? parseGeoSyllabusSections(answer) : [];
        setFeatureSections(parsed.length > 0 ? parsed : fallbackSections);
      } catch (err) {
        console.error("Error fetching feature details:", err);
        setFeatureSections(fallbackSections);
      } finally {
        setIsFeatureLoading(false);
      }
    },
    [apiResponse?.explanation]
  );

  useEffect(() => {
    if (!showResult || isLoading || !apiResponse) return;
    if (apiResponse.searchMode !== "entity" || formattedFeatures.length !== 1) return;
    if (autoOpenedRef.current) return;

    autoOpenedRef.current = true;
    handleFeaturePress(formattedFeatures[0]);
  }, [showResult, isLoading, apiResponse, formattedFeatures, handleFeaturePress]);

  const closeFeatureModal = () => {
    setSelectedFeature(null);
    setFeatureSections([]);
    setIsFeatureLoading(false);
  };

  return (
    <LinearGradient
      colors={[
        colors.backgroundStart,
        colors.backgroundMiddle,
        colors.backgroundEnd,
      ]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={styles.scroll}
          >
            <ScreenHeader
              onBack={() => router.back()}
              title="Geography - Maps"
              subtitle="GIS-style map + AI analysis for O Level."
              icon="map-search-outline"
            />

            <View style={styles.guidelinesCard}>
              <Pressable
                onPress={() => setShowGuidelines(!showGuidelines)}
                style={styles.guidelinesHeader}
              >
                <View style={styles.guidelinesHeaderLeft}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={20}
                    color={colors.accent}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.guidelinesTitle}>Syllabus Map Guidance</Text>
                </View>
                <MaterialCommunityIcons
                  name={showGuidelines ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>

              {showGuidelines && (
                <View style={styles.guidelinesContent}>
                  <Text style={styles.guidelinesIntro}>
                    To visualize features on the GIS map, enter topics following these rules:
                  </Text>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Map Themes: </Text>
                      Search categories like Rivers, Crops, Dams, Forests, Ports, Provinces, or Deserts.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Specific Entities: </Text>
                      Search names like Indus River, Tarbela Dam, Sindh, Thar Desert, or Karachi Port.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="gesture-tap" size={16} color={colors.accent} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Interaction: </Text>
                      Tap on the highlighted map features to view detailed 4-point curriculum notes.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Avoid: </Text>
                      Non-geographical topics, history, general sciences, or other countries.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <SectionCard
              label="Ask or upload"
              icon="map-search-outline"
              style={styles.mainCard}
            >
              <GeoInput
                compact
                onSubmit={handleSubmit}
                onFocus={() => setShowGuidelines(false)}
              />
            </SectionCard>

            {isLoading && showResult && (
              <AppLoader
                title="Building your map"
                subtitle={
                  searchQuery.trim()
                    ? `Analyzing “${searchQuery.trim()}” for O Level Geography…`
                    : "Preparing GIS data…"
                }
              />
            )}

            {isError && showResult && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error?.message || "Failed to fetch map. Please try again."}
                </Text>
              </View>
            )}

            {showResult && !isLoading && apiResponse && (
              formattedFeatures.length > 0 ? (
                <View style={styles.resultBlock}>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultHeading}>GIS Visualization</Text>
                    {selectedFeature ? (
                      <Pressable
                        onPress={() => {
                          setSelectedFeature(null);
                          setFeatureSections([]);
                        }}
                      >
                        <Text style={styles.clearBtn}>Clear Selection</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  {apiResponse.searchMode === "category" && formattedFeatures.length > 1 ? (
                    <Text style={styles.tapHint}>
                      Tap any feature on the map for a 4-part breakdown (e.g. Sindh, Indus).
                    </Text>
                  ) : null}

                  {apiResponse.searchMode === "entity" && apiResponse.focusedEntity ? (
                    <Text style={styles.tapHint}>
                      Showing {apiResponse.focusedEntity}. Tap the map label to reopen details.
                    </Text>
                  ) : null}

                  <View style={styles.mapShell}>
                    <GeoMapView
                      rivers={formattedFeatures}
                      onFeaturePress={handleFeaturePress}
                      selectedFeatureId={selectedFeature?.label}
                    />
                  </View>

                  <GeoAnswerCard
                    queryType="text"
                    answer={apiResponse?.explanation}
                  />
                </View>
              ) : (
                <View style={styles.noDataCard}>
                  <View style={styles.noDataIconBg}>
                    <MaterialCommunityIcons
                      name="map-marker-off"
                      size={40}
                      color={colors.accent}
                    />
                  </View>
                  <Text style={styles.noDataTitle}>Not in Syllabus</Text>
                  <Text style={styles.noDataText}>
                    The query &quot;{searchQuery}&quot; is not recognized as a geographical
                    feature in the O-Level syllabus. Please search for specific
                    topics like Rivers, Dams, Crops, or Provinces.
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setShowResult(false)}
                    style={{ width: "80%" }}
                  >
                    <View style={styles.retryBtn}>
                      <Text style={styles.retryBtnText}>Try Another Topic</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <GeoFeatureModal
        feature={selectedFeature}
        visible={!!selectedFeature}
        onClose={closeFeatureModal}
        syllabusSections={featureSections}
        isLoadingDetail={isFeatureLoading}
      />
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scroll: {
      paddingHorizontal: 22,
      paddingBottom: 130,
      paddingTop: 8,
    },
    mainCard: {
      marginTop: 8,
      borderRadius: 24,
      padding: 18,
    },
    resultBlock: { marginTop: 20 },
    resultHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    resultHeading: {
      color: colors.accent,
      ...Typography.sectionLabel,
    },
    clearBtn: { color: colors.accent, ...Typography.buttonSmall },
    tapHint: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 10,
      fontWeight: "600",
    },
    mapShell: {
      height: 340,
      borderRadius: 20,
      overflow: "hidden",
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    errorBox: {
      marginTop: 20,
      padding: 14,
      borderRadius: 14,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    errorText: { color: colors.danger, ...Typography.bodySmall, fontWeight: "600" },
    noDataCard: {
      marginTop: 30,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 24,
      padding: 30,
      alignItems: "center",
    },
    noDataIconBg: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.dangerSoft,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },
    noDataTitle: {
      color: colors.textPrimary,
      ...Typography.screenTitle,
      marginBottom: 10,
    },
    noDataText: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      textAlign: "center",
      marginBottom: 24,
    },
    retryBtn: {
      backgroundColor: colors.primary,
      paddingHorizontal: 36,
      paddingVertical: 14,
      borderRadius: 16,
      alignItems: "center",
    },
    retryBtnText: { color: colors.buttonText, ...Typography.button },
    guidelinesCard: {
      marginTop: 10,
      marginBottom: 6,
      borderRadius: 20,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
    },
    guidelinesHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 14,
    },
    guidelinesHeaderLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    guidelinesTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
    },
    guidelinesContent: {
      paddingHorizontal: 14,
      paddingBottom: 14,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    guidelinesIntro: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 16,
      marginBottom: 10,
      marginTop: 10,
    },
    guidelineRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 8,
    },
    guidelineIcon: {
      marginRight: 8,
      marginTop: 2,
    },
    guidelineText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 16,
    },
    boldLabel: { fontWeight: "700", color: colors.textPrimary },
  });
