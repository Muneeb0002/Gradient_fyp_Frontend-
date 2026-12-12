import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import HistoryAnswerCard from "../../components/history/HistoryAnswerCard";
import AppDecor from "../../components/shared/AppDecor";
import SubjectResultActions from "../../components/shared/SubjectResultActions";
import { getPendingHistoryImage } from "../../lib/pendingHistoryImage";
import { backToSubjectHub } from "../../lib/subjectNavigation";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function HistorySolutionScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const { marks, imageCount, mode, answer, question, sourceImageUri, inputPath } =
    useLocalSearchParams();

  const rawInput = Array.isArray(inputPath) ? inputPath[0] : inputPath;
  const returnInput =
    typeof rawInput === "string" && rawInput.length
      ? rawInput
      : mode === "image"
        ? "/history/image"
        : "/history/theory";

  const modeValue = mode === "image" ? "image" : "theory";
  const modeLabel = modeValue === "image" ? "Image-based" : "Theory-based";
  const isImageMode = modeValue === "image";

  const sourceUriParam = Array.isArray(sourceImageUri)
    ? sourceImageUri[0]
    : sourceImageUri;
  let decodedParamUri = "";
  if (typeof sourceUriParam === "string" && sourceUriParam.length > 0) {
    try {
      decodedParamUri = decodeURIComponent(sourceUriParam);
    } catch {
      decodedParamUri = sourceUriParam;
    }
  }

  const inputImageUri = getPendingHistoryImage() || decodedParamUri;

  const cleanAnswer =
    typeof answer === "string"
      ? answer
      : answer
        ? JSON.stringify(answer, null, 2)
        : "No answer generated";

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
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => backToSubjectHub(router, "history")}
              hitSlop={8}
              style={styles.backPill}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={18}
                color={colors.textPrimary}
              />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.topCode} numberOfLines={1}>
              {isImageMode ? "HISTORY • IMAGE PRACTICE" : "HISTORY • THEORY PRACTICE"}
            </Text>
          </View>

          {/* Hero Header */}
          <View style={styles.heroRow}>
            <View style={styles.heroIconCircle}>
              <MaterialCommunityIcons
                name="file-document-check-outline"
                size={26}
                color={colors.buttonText}
              />
            </View>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroTitle}>Model Answer</Text>
              <Text style={styles.heroSubtitle}>
                {`${modeLabel} • Target: ${marks ?? "?"} Marks${
                  imageCount && Number(imageCount) > 0
                    ? ` • ${imageCount} source image${
                        Number(imageCount) > 1 ? "s" : ""
                      }`
                    : ""
                }`}
              </Text>
              <View style={styles.heroPillsRow}>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>Syllabus 2059/01</Text>
                </View>
                <View style={styles.heroPillAccent}>
                  <Text style={styles.heroPillAccentText}>Verified Rubric</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Question Card (Theory mode) */}
          {!isImageMode ? (
            <View style={styles.questionCard}>
              <View style={styles.cardLabelRow}>
                <MaterialCommunityIcons
                  name="help-circle-outline"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.questionLabel}>QUESTION</Text>
              </View>
              <Text style={styles.qText}>
                {question || "No question provided."}
              </Text>
            </View>
          ) : null}

          {/* Source Image Card (Image mode) */}
          {isImageMode && inputImageUri ? (
            <View style={styles.imageCard}>
              <View style={styles.cardLabelRow}>
                <MaterialCommunityIcons
                  name="image-outline"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.questionLabel}>YOUR SOURCE IMAGE</Text>
              </View>
              <Image
                source={{ uri: inputImageUri }}
                style={styles.sourceImage}
                contentFit="contain"
                transition={200}
                accessibilityRole="image"
                accessibilityLabel="Uploaded source image for this answer"
              />
            </View>
          ) : null}

          {/* Existing AI Answer Card (Untouched) */}
          <View style={styles.answerWrap}>
            <HistoryAnswerCard
              marks={marks}
              mode={modeValue}
              answer={cleanAnswer}
            />
          </View>

          <SubjectResultActions
            subject="history"
            inputHref={returnInput}
            anotherTitle="Ask Another Question"
          />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scroll: {
      paddingHorizontal: 20,
      paddingBottom: 120,
      paddingTop: 10,
    },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 16,
    },
    backPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    backText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "700",
    },
    topCode: {
      flex: 1,
      textAlign: "right",
      color: colors.textMuted,
      fontSize: 10.5,
      fontWeight: "700",
      letterSpacing: 0.4,
    },
    heroRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 18,
    },
    heroIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.28,
          shadowRadius: 10,
        },
        android: { elevation: 4 },
      }),
    },
    heroTextCol: {
      flex: 1,
      marginLeft: 14,
      minWidth: 0,
    },
    heroTitle: {
      color: colors.textPrimary,
      fontSize: 23,
      fontWeight: "800",
      letterSpacing: -0.3,
    },
    heroSubtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
    heroPillsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 7,
    },
    heroPill: {
      paddingVertical: 3,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    heroPillText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "600",
    },
    heroPillAccent: {
      paddingVertical: 3,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    heroPillAccentText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "700",
    },
    questionCard: {
      borderRadius: 18,
      padding: 16,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginBottom: 16,
    },
    imageCard: {
      borderRadius: 18,
      padding: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 16,
    },
    cardLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 6,
    },
    questionLabel: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
      letterSpacing: 0.6,
    },
    qText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      lineHeight: 24,
    },
    sourceImage: {
      width: "100%",
      height: 220,
      borderRadius: 14,
      marginTop: 4,
      backgroundColor: colors.surfaceAlt,
    },
    answerWrap: {
      borderRadius: 20,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
  });
