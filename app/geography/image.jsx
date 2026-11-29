import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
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
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import ScreenHeader from "../../components/shared/ScreenHeader";
import ThemedMessageModal from "../../components/shared/ThemedMessageModal";
import { openSubjectResult } from "../../lib/subjectNavigation";
import { useGeographyAnalyzeImage } from "../../src/hooks/useGeographyAnalyzeImage.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const MAX_IMAGES = 1;

export default function GeographyImageScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [images, setImages] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [showGuidelines, setShowGuidelines] = useState(true);

  const pickImage = async () => {
    if (images.length >= MAX_IMAGES) {
      Alert.alert("Limit reached", `You can add up to ${MAX_IMAGES} images.`);
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required!", "Please allow media access to upload images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setImages((prev) => [...prev, result.assets[0].uri].slice(0, MAX_IMAGES));
    }
  };

  const removeAt = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const { mutate, isPending } = useGeographyAnalyzeImage();

  const handleGenerate = () => {
    if (images.length === 0) {
      setDialog({ title: "Image required", message: "Please upload an image." });
      return;
    }

    const formData = new FormData();
    const uri = images[0];
    const filename = uri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    formData.append("images", {
      uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
      name: filename || "upload.jpg",
      type,
    });

    mutate(formData, {
      onSuccess: (res) => {
        const responseData = res?.data;
        const finalAnswer = responseData?.answer;

        if (finalAnswer) {
          openSubjectResult(router, {
            pathname: "/geography/solution",
            params: {
              answer: finalAnswer,
              marks: String(responseData?.marks || "4"),
              image: images[0],
              mode: "image",
              queryType: "analysis",
              question: "Image Analysis",
              features: JSON.stringify(responseData?.features || []),
              inputPath: "/geography/image",
            },
          });
        } else {
          setDialog({ title: "Note", message: "Image is not geography-related." });
        }
      },
      onError: (err) => {
        setDialog({ title: "Error", message: err.message || "Network Error" });
      },
    });
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={styles.safe}>
        <ThemedMessageModal
          visible={!!dialog}
          title={dialog?.title}
          message={dialog?.message ?? ""}
          onClose={() => setDialog(null)}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.flex}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <ScreenHeader
              onBack={() => router.back()}
              title="Geography - Image"
              subtitle="Upload sources and get image-based structure"
              icon="image-search-outline"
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
                  <Text style={styles.guidelinesTitle}>Image Submission Guidelines</Text>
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
                    To successfully analyze your image question, please follow these guidelines:
                  </Text>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Supported Images: </Text>
                      Geography past-paper figures, maps, climate charts, or crop/industry diagrams.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Clarity: </Text>
                      Ensure text, labels, and features are clearly visible in the photo.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Rejected Images: </Text>
                      Selfies, memes, unrelated text files, or non-geography homework.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.accent} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineNote}>
                      <Text style={{ fontWeight: "700" }}>Validation Gate: </Text>
                      Irrelevant images will fail the relevance check with an examiner message.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.uploadLabel}>Source image (max 1)</Text>

              <View style={styles.grid}>
                {images.map((uri, idx) => (
                  <View key={`${uri}-${idx}`} style={styles.thumbWrap}>
                    <Image source={{ uri }} style={styles.thumb} resizeMode="cover" />
                    <Pressable
                      onPress={() => removeAt(idx)}
                      style={styles.removeFab}
                      hitSlop={8}
                    >
                      <MaterialCommunityIcons
                        name="close-circle"
                        size={22}
                        color={colors.white}
                      />
                    </Pressable>
                  </View>
                ))}

                {images.length < 1 && (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={pickImage}
                    style={styles.addTileWrap}
                  >
                    <View style={styles.addTile}>
                      <MaterialCommunityIcons
                        name="image-plus"
                        size={28}
                        color={colors.accent}
                      />
                      <Text style={styles.addTileText}>Add Image</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.uploadHint}>
                Upload a photo of a geography map, graph, or diagram to get a detailed examiner-style analysis.
              </Text>

              {isPending ? (
                <AppLoader
                  compact
                  title="Analyzing image"
                  subtitle="AI is reading your map or diagram…"
                />
              ) : null}

              <PrimaryButton
                title={isPending ? "Analyzing…" : "Generate ans"}
                handlePress={handleGenerate}
                disabled={isPending}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1 },
    flex: { flex: 1 },
    scrollContent: {
      paddingHorizontal: 22,
      paddingBottom: 48,
      paddingTop: 8,
      flexGrow: 1,
    },
    card: {
      marginTop: 8,
      borderRadius: 24,
      padding: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.14,
          shadowRadius: 14,
        },
        android: { elevation: 4 },
      }),
    },
    uploadLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      marginTop: 6,
      marginBottom: 10,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginHorizontal: -4,
    },
    thumbWrap: {
      width: "31%",
      marginHorizontal: "1%",
      marginBottom: 8,
      aspectRatio: 1,
      borderRadius: 14,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    thumb: { width: "100%", height: "100%" },
    removeFab: {
      position: "absolute",
      top: 4,
      right: 4,
      backgroundColor: "rgba(0,0,0,0.45)",
      borderRadius: 12,
    },
    addTileWrap: {
      width: "31%",
      marginHorizontal: "1%",
      marginBottom: 8,
      aspectRatio: 1,
    },
    addTile: {
      flex: 1,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.cardBorder,
      borderStyle: "dashed",
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
      padding: 6,
    },
    addTileText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      marginTop: 4,
      textAlign: "center",
    },
    uploadHint: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 8,
    },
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
    guidelineNote: {
      flex: 1,
      color: colors.accent,
      fontSize: 11,
      lineHeight: 15,
    },
    boldLabel: { fontWeight: "700", color: colors.textPrimary },
  });
