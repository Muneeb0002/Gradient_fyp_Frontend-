import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";

import useHistoryImageTheory from "../../src/hooks/useHistoryImageTheory";

import Colors from "../../constants/Colors";
import { openSubjectResult } from "../../lib/subjectNavigation";
import { setPendingHistoryImage } from "../../lib/pendingHistoryImage";

const MAX_IMAGES = 1;

export default function HistoryImageScreen() {
  const router = useRouter();

  const [marks, setMarks] = useState(3);
  const [images, setImages] = useState([]);
  const [showGuidelines, setShowGuidelines] = useState(true);

  const { mutate: analyzeImageTheory, isPending } = useHistoryImageTheory();

  // =========================
  // PICK IMAGE
  // =========================
  const pickImage = async () => {
    try {
      if (images.length >= MAX_IMAGES) {
        Alert.alert(
          "Limit reached",
          MAX_IMAGES === 1
            ? "Only 1 source image is allowed."
            : `You can add up to ${MAX_IMAGES} images.`,
        );
        return;
      }

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow gallery access to upload image.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: false,
        base64: true, // IMPORTANT
      });

      if (!result.canceled && result.assets?.length > 0) {
        const selected = result.assets[0];

        if (!selected.base64) {
          Alert.alert("Error", "Image conversion failed.");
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
      Alert.alert("Error", "Failed to pick image.");
    }
  };

  // =========================
  // REMOVE IMAGE
  // =========================
  const removeAt = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleGenerate = async () => {
    try {
      if (!images.length) {
        Alert.alert("Image required", "Please upload an image first.");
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
          Alert.alert(
            "Analysis Failed",
            error?.message || "Something went wrong",
          );
        },
      });
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to process image.");
    }
  };

  return (
    <LinearGradient
      colors={[
        Colors.backgroundStart,
        Colors.backgroundMiddle,
        Colors.backgroundEnd,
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
            {/* HEADER */}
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
                    color={Colors.accent}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.guidelinesTitle}>Image Submission Guidelines</Text>
                </View>
                <MaterialCommunityIcons
                  name={showGuidelines ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={Colors.textMuted}
                />
              </Pressable>

              {showGuidelines && (
                <View style={styles.guidelinesContent}>
                  <Text style={styles.guidelinesIntro}>
                    To successfully analyze your history source, please follow these guidelines:
                  </Text>
                  
                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={Colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={{ fontWeight: "700", color: Colors.white }}>Supported Sources: </Text>
                      O-Level History Paper 1 sources (cartoons, paintings, historical maps, text passages).
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={Colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={{ fontWeight: "700", color: Colors.white }}>Clarity: </Text>
                      Ensure source details, texts, captions, and cartoons are clearly legible.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="close-circle" size={16} color={Colors.danger} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={{ fontWeight: "700", color: Colors.white }}>Rejected Images: </Text>
                      Selfies, memes, unrelated text files, or non-history homework.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={16} color={Colors.accent} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineNote}>
                      <Text style={{ fontWeight: "700" }}>Validation Gate: </Text>
                      Images outside Pakistan History (1500-present) will fail the check with an examiner message.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* MAIN CARD */}
            <View style={styles.card}>
              <Text style={styles.uploadLabel}>
                Source image (max {MAX_IMAGES})
              </Text>
              <View style={styles.grid}>
                {/* IMAGE PREVIEW */}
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
                        color={Colors.white}
                      />
                    </Pressable>
                  </View>
                ))}

                {/* ADD BUTTON */}
                {images.length < MAX_IMAGES && (
                  <Pressable
                    onPress={pickImage}
                    style={({ pressed }) => [
                      styles.addTile,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="image-plus"
                      size={28}
                      color={Colors.accent}
                    />

                    <Text style={styles.addTileText}>
                      Add ({images.length}/{MAX_IMAGES})
                    </Text>
                  </Pressable>
                )}
              </View>
              <Text style={styles.uploadHint}>
                Upload notes, diagrams, maps, or history source images for
                AI-based answer generation.
              </Text>
              {/* MARKS */}
              <Text style={styles.marksLabel}>Marks (answer length)</Text>
              <View style={styles.marksRow}>
                {[3, 5].map((m) => (
                  <Pressable
                    key={m}
                    onPress={() => setMarks(m)}
                    style={[
                      styles.markChip,
                      marks === m && styles.markChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.markChipText,
                        marks === m && styles.markChipTextActive,
                      ]}
                    >
                      {m} marks
                    </Text>
                  </Pressable>
                ))}
              </View>
              {/* SUBMIT */}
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

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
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
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.22,
        shadowRadius: 14,
      },

      android: {
        elevation: 8,
      },
    }),
  },

  uploadLabel: {
    color: Colors.textSecondary,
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
    borderColor: Colors.cardBorder,
    position: "relative",
  },

  thumb: {
    width: "100%",
    height: "100%",
  },

  removeFab: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 12,
    padding: 2,
    zIndex: 2,
  },

  addTile: {
    width: "31%",
    marginHorizontal: "1%",
    marginBottom: 8,
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
    borderStyle: "dashed",
    backgroundColor: Colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },

  addTileText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
  },

  uploadHint: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 14,
  },

  marksLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
  },

  marksRow: {
    flexDirection: "row",
    marginBottom: 18,
  },

  markChip: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },

  markChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },

  markChipText: {
    color: Colors.textSecondary,
    fontWeight: "800",
    fontSize: 14,
  },

  markChipTextActive: {
    color: Colors.white,
  },
  guidelinesCard: {
    marginTop: 10,
    marginBottom: 6,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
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
    color: Colors.white,
    fontSize: 14,
    fontWeight: "700",
  },
  guidelinesContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
  },
  guidelinesIntro: {
    color: Colors.textSecondary,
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
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  guidelineNote: {
    flex: 1,
    color: Colors.accent,
    fontSize: 11,
    lineHeight: 15,
  },
});
