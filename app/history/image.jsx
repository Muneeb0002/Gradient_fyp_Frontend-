import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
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
import ScreenHeader from "../../components/shared/ScreenHeader";
import { setPendingHistoryImage } from "../../lib/pendingHistoryImage";
import { openSubjectResult } from "../../lib/subjectNavigation";
import useHistoryImageTheory from "../../src/hooks/useHistoryImageTheory";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { toast } from "../../src/store/useToastStore";

const MAX_IMAGES = 1;

export default function HistoryImageScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [marks, setMarks] = useState(3);
  const [images, setImages] = useState([]);
  const [showGuidelines, setShowGuidelines] = useState(true);

  const { mutate: analyzeImageTheory, isPending } = useHistoryImageTheory();

  const pickImage = async () => {
    try {
      if (images.length >= MAX_IMAGES) {
        toast.error(
          MAX_IMAGES === 1
            ? "Only 1 source image is allowed."
            : `You can add up to ${MAX_IMAGES} images.`,
          { title: "Limit reached" }
        );
        return;
      }

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        toast.error("Please allow gallery access to upload image.", {
          title: "Permission required",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: false,
        base64: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const selected = result.assets[0];

        if (!selected.base64) {
          toast.error("Image conversion failed.", { title: "Error" });
          return;
        }

        setImages([
          {
            uri: selected.uri,
            base64: selected.base64,
          },
        ]);
      }
    } catch (error) {
      console.log("Pick Image Error:", error);
      toast.error("Failed to pick image.", { title: "Error" });
    }
  };

  const removeAt = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleGenerate = async () => {
    try {
      if (!images.length) {
        toast.error("Please upload an image first.", {
          title: "Image required",
        });
        return;
      }

      const payload = {
        marks: String(marks),
        imageUri: images[0].uri,
      };

      analyzeImageTheory(payload, {
        onSuccess: (response) => {
          const finalAnswer =
            response?.data?.answer ||
            response?.data?.data?.answer ||
            response?.answer ||
            response?.result ||
            "No answer generated";

          if (images[0]?.uri) {
            setPendingHistoryImage(images[0].uri);
          }

          openSubjectResult(router, {
            pathname: "/history/solution",
            params: {
              marks: String(marks),
              mode: "image",
              imageCount: String(images.length),
              sourceImageUri: encodeURIComponent(images[0].uri),
              answer: finalAnswer,
              inputPath: "/history/image",
            },
          });
        },

        onError: (error) => {
          toast.error(error?.message || "Something went wrong", {
            title: "Analysis Failed",
          });
        },
      });
    } catch (error) {
      console.log(error);
      toast.error("Failed to process image.", { title: "Error" });
    }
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

      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            onBack={() => router.back()}
            title="History - Image"
            subtitle="Upload source image and generate structured answer"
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
                  To successfully analyze your history source, please follow these guidelines:
                </Text>

                <View style={styles.guidelineRow}>
                  <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                  <Text style={styles.guidelineText}>
                    <Text style={styles.boldLabel}>Supported Sources: </Text>
                    O-Level History Paper 1 sources (cartoons, paintings, historical maps, text passages).
                  </Text>
                </View>

                <View style={styles.guidelineRow}>
                  <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                  <Text style={styles.guidelineText}>
                    <Text style={styles.boldLabel}>Clarity: </Text>
                    Ensure source details, texts, captions, and cartoons are clearly legible.
                  </Text>
                </View>

                <View style={styles.guidelineRow}>
                  <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} style={styles.guidelineIcon} />
                  <Text style={styles.guidelineText}>
                    <Text style={styles.boldLabel}>Rejected Images: </Text>
                    Selfies, memes, unrelated text files, or non-history homework.
                  </Text>
                </View>

                <View style={styles.guidelineRow}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.accent} style={styles.guidelineIcon} />
                  <Text style={styles.guidelineNote}>
                    <Text style={{ fontWeight: "700" }}>Validation Gate: </Text>
                    Images outside Pakistan History (1500-present) will fail the check with an examiner message.
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.uploadLabel}>
              Source image (max {MAX_IMAGES})
            </Text>
            <View style={styles.grid}>
              {images.map((item, idx) => (
                <View key={`${item.uri}-${idx}`} style={styles.thumbWrap}>
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />

                  <Pressable
                    onPress={() => removeAt(idx)}
                    style={styles.removeFab}
                  >
                    <MaterialCommunityIcons
                      name="close-circle"
                      size={22}
                      color={colors.white}
                    />
                  </Pressable>
                </View>
              ))}

              {images.length < MAX_IMAGES && (
                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={pickImage}
                  style={styles.addTileWrap}
                >
                  <View style={styles.addTile}>
                    <MaterialCommunityIcons
                      name="image-plus"
                      size={28}
                      color={colors.accent}
                    />
                    <Text style={styles.addTileText}>
                      Add ({images.length}/{MAX_IMAGES})
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.uploadHint}>
              Upload notes, diagrams, maps, or history source images for
              AI-based answer generation.
            </Text>
            <Text style={styles.marksLabel}>Marks (answer length)</Text>
            <View style={styles.marksRow}>
              {[3, 5].map((m) => (
                <TouchableOpacity
                  key={m}
                  activeOpacity={0.8}
                  onPress={() => setMarks(m)}
                  style={{ flex: 1, marginHorizontal: 5 }}
                >
                  <View style={[styles.markChip, marks === m && styles.markChipActive]}>
                    <Text
                      style={[
                        styles.markChipText,
                        marks === m && styles.markChipTextActive,
                      ]}
                    >
                      {m} marks
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            <PrimaryButton
              title="Generate image answer"
              handlePress={handleGenerate}
              isLoading={isPending}
            />
          </View>
        </ScrollView>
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
      position: "relative",
    },
    thumb: { width: "100%", height: "100%" },
    removeFab: {
      position: "absolute",
      top: 4,
      right: 4,
      backgroundColor: "rgba(0,0,0,0.45)",
      borderRadius: 12,
      padding: 2,
      zIndex: 2,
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
      marginTop: 8,
      marginBottom: 14,
    },
    marksLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      marginBottom: 10,
    },
    marksRow: {
      flexDirection: "row",
      marginBottom: 18,
    },
    markChip: {
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    markChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    markChipText: {
      color: colors.textSecondary,
      fontWeight: "800",
      fontSize: 14,
    },
    markChipTextActive: {
      color: colors.buttonText,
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
