import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AssessmentResultCard from "../../components/assessments/AssessmentResultCard";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { ASSESSMENT_SUBJECTS } from "../../src/assessments.api.js";
import { useEvaluateAssessment } from "../../src/hooks/useAssessments";
import { useOcrExtract } from "../../src/hooks/useOcrExtract";
import { MAX_OCR_IMAGE_BYTES, OCR_MODES } from "../../src/ocr.api.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { toast } from "../../src/store/useToastStore";

const MARKS_PRESETS = [2, 4, 6, 7, 10, 14];

export default function AnswerAssessmentScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [subject, setSubject] = useState("history");
  const [questionText, setQuestionText] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [marksAvailable, setMarksAvailable] = useState(4);
  const [topicTag, setTopicTag] = useState("");
  const [markingCriteria, setMarkingCriteria] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const [result, setResult] = useState(null);

  const [ocrMode, setOcrMode] = useState("auto");
  const [ocrMeta, setOcrMeta] = useState(null);
  const [ocrImageUri, setOcrImageUri] = useState("");

  const { mutate, isPending } = useEvaluateAssessment();
  const { mutate: extractOcr, isPending: isOcrPending } = useOcrExtract();

  const isBusy = isPending || isOcrPending;
  const canSubmit =
    Boolean(questionText.trim()) && Boolean(answerText.trim()) && !isBusy;

  const wordCount = answerText.trim()
    ? answerText.trim().split(/\s+/).length
    : 0;
  const hasOptionalContext = Boolean(topicTag.trim() || markingCriteria.trim());

  const handlePickOcrImage = async (source) => {
    try {
      const permission =
        source === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        toast.error(
          source === "camera"
            ? "Camera permission is required to scan an answer."
            : "Gallery permission is required to upload an image.",
          { title: "Permission required" }
        );
        return;
      }

      const pickerOptions = {
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: false,
      };

      const pickerResult =
        source === "camera"
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (pickerResult.canceled || !pickerResult.assets?.length) {
        return;
      }

      const asset = pickerResult.assets[0];
      if (
        typeof asset.fileSize === "number" &&
        asset.fileSize > MAX_OCR_IMAGE_BYTES
      ) {
        toast.error(
          "Image exceeds the 10 MB limit. Please select a smaller image.",
          { title: "Image too large" }
        );
        return;
      }

      setOcrImageUri(asset.uri || "");
      setOcrMeta(null);

      extractOcr(
        {
          imageUri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
          file: asset.file,
          fileSize: asset.fileSize,
          mode: ocrMode,
        },
        {
          onSuccess: (ocrResult) => {
            const extracted = String(ocrResult?.raw_text ?? "").trim();
            if (!extracted) {
              toast.error(
                "No text was detected in this image. Try a clearer photo or another OCR mode.",
                { title: "No text found" }
              );
              return;
            }
            setAnswerText((prev) => {
              const existing = prev.trim();
              return existing ? `${prev}\n\n${extracted}` : extracted;
            });
            setOcrMeta({
              confidence: ocrResult.confidence,
              language_detected: ocrResult.language_detected,
              processing_time_ms: ocrResult.processing_time_ms,
            });
            toast.success("Text extracted from image", {
              title: "OCR complete",
            });
          },
          onError: (err) => {
            const message =
              err?.code === "ECONNABORTED"
                ? "Text extraction timed out. Try a smaller or clearer image."
                : getApiErrorMessage(
                    err,
                    "Could not extract text from image. Please try again."
                  );
            toast.error(message, { title: "OCR failed" });
          },
        }
      );
    } catch {
      toast.error("Failed to pick image. Please try again.");
    }
  };

  const handleDismissOcrMeta = () => {
    setOcrMeta(null);
    setOcrImageUri("");
  };

  const adjustMarks = (delta) => {
    setMarksAvailable((prev) => Math.min(100, Math.max(1, prev + delta)));
  };

  const handleSubmit = () => {
    const cleanQuestion = questionText.trim();
    const cleanAnswer = answerText.trim();

    if (!cleanQuestion) {
      toast.error("Please enter the question.");
      return;
    }
    if (!cleanAnswer) {
      toast.error("Please enter your answer.");
      return;
    }

    mutate(
      {
        subject,
        question_text: cleanQuestion,
        answer_text: cleanAnswer,
        marks_available: marksAvailable,
        marking_criteria: markingCriteria.trim(),
        topic_tag: topicTag.trim(),
      },
      {
        onSuccess: (assessment) => {
          toast.success("Answer evaluated!", { title: "Assessment ready" });
          setResult(assessment);
        },
        onError: (err) => {
          const message =
            err?.code === "ECONNABORTED"
              ? "Assessment timed out. Please try again."
              : getApiErrorMessage(
                  err,
                  "Could not evaluate your answer. Please try again."
                );
          toast.error(message, { title: "Evaluation failed" });
        },
      }
    );
  };

  const handleEditAndRetry = () => {
    setResult(null);
  };

  const handleNewAssessment = () => {
    setQuestionText("");
    setAnswerText("");
    setTopicTag("");
    setMarkingCriteria("");
    setMarksAvailable(4);
    setOcrMeta(null);
    setOcrImageUri("");
    setResult(null);
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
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
            contentContainerStyle={styles.scrollContent}
          >
            <ScreenHeader
              onBack={() => router.back()}
              title="Answer Assessment"
              subtitle="Rubric-based marking and detailed feedback."
              icon="file-check-outline"
            />

            {result ? (
              <AssessmentResultCard
                assessment={result}
                onEditAndRetry={handleEditAndRetry}
                onNewAssessment={handleNewAssessment}
              />
            ) : (
              <>
                {/* Paper Setup Card */}
                <View style={styles.card}>
                  <Text style={styles.kicker}>Paper setup</Text>

                  <Text style={styles.fieldLabel}>Subject</Text>
                  <View style={styles.subjectWrap}>
                    {ASSESSMENT_SUBJECTS.map((item) => {
                      const selected = subject === item.value;
                      return (
                        <TouchableOpacity
                          key={item.value}
                          activeOpacity={0.78}
                          disabled={isBusy}
                          onPress={() => {
                            setSubject(item.value);
                          }}
                          style={[
                            styles.subjectPill,
                            selected && styles.subjectPillSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.subjectPillText,
                              selected && styles.subjectPillTextSelected,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.marksHeaderRow}>
                    <View>
                      <Text style={styles.marksTitle}>Marks available</Text>
                      <Text style={styles.marksSub}>1 – 100</Text>
                    </View>

                    <View style={styles.stepperGroup}>
                      <TouchableOpacity
                        activeOpacity={0.72}
                        disabled={isBusy || marksAvailable <= 1}
                        onPress={() => adjustMarks(-1)}
                        style={[
                          styles.stepperBtn,
                          (isBusy || marksAvailable <= 1) &&
                            styles.stepperBtnDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="minus"
                          size={17}
                          color={
                            isBusy || marksAvailable <= 1
                              ? colors.textMuted
                              : colors.textPrimary
                          }
                        />
                      </TouchableOpacity>
                      <View style={styles.stepperDivider} />
                      <Text style={styles.stepperValue}>{marksAvailable}</Text>
                      <View style={styles.stepperDivider} />
                      <TouchableOpacity
                        activeOpacity={0.72}
                        disabled={isBusy || marksAvailable >= 100}
                        onPress={() => adjustMarks(1)}
                        style={[
                          styles.stepperBtn,
                          (isBusy || marksAvailable >= 100) &&
                            styles.stepperBtnDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="plus"
                          size={17}
                          color={
                            isBusy || marksAvailable >= 100
                              ? colors.textMuted
                              : colors.textPrimary
                          }
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.presetRow}>
                    {MARKS_PRESETS.map((mark) => {
                      const selected = marksAvailable === mark;
                      return (
                        <TouchableOpacity
                          key={mark}
                          activeOpacity={0.78}
                          disabled={isBusy}
                          onPress={() => {
                            setMarksAvailable(mark);
                          }}
                          style={[
                            styles.presetPill,
                            selected && styles.presetPillSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.presetPillText,
                              selected && styles.presetPillTextSelected,
                            ]}
                          >
                            {mark}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Exam Sheet Card */}
                <View style={styles.card}>
                  <View style={styles.labelRow}>
                    <Text style={styles.kickerNoMargin}>Question</Text>
                    <Text style={styles.labelMeta}>Required</Text>
                  </View>
                  <TextInput
                    value={questionText}
                    onChangeText={(text) => {
                      setQuestionText(text);
                    }}
                    editable={!isBusy}
                    multiline
                    textAlignVertical="top"
                    placeholder="e.g. Explain one reason for the creation of Pakistan."
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, styles.questionInput]}
                  />

                  <View style={styles.divider} />

                  <View style={styles.labelRow}>
                    <Text style={styles.kickerNoMargin}>Your answer</Text>
                    <Text style={styles.labelMeta}>
                      {wordCount} {wordCount === 1 ? "word" : "words"}
                    </Text>
                  </View>

                  {/* Import from Photo (OCR) Toolbar */}
                  <View style={styles.ocrToolbar}>
                    <View style={styles.ocrHeaderRow}>
                      <MaterialCommunityIcons
                        name="text-recognition"
                        size={16}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.ocrTitle}>Import from photo</Text>
                    </View>

                    <View style={styles.segmentedTrack}>
                      {OCR_MODES.map((item) => {
                        const selected = ocrMode === item.value;
                        return (
                          <TouchableOpacity
                            key={item.value}
                            activeOpacity={0.78}
                            disabled={isBusy}
                            onPress={() => {
                              setOcrMode(item.value);
                            }}
                            style={[
                              styles.segmentItem,
                              selected && styles.segmentItemSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.segmentText,
                                selected && styles.segmentTextSelected,
                              ]}
                              numberOfLines={1}
                            >
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.ocrButtonsRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={isBusy}
                        onPress={() => handlePickOcrImage("camera")}
                        style={[
                          styles.ocrActionButton,
                          isBusy && styles.ocrActionButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="camera-outline"
                          size={17}
                          color={colors.accent}
                        />
                        <Text style={styles.ocrActionButtonText}>Camera</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={isBusy}
                        onPress={() => handlePickOcrImage("gallery")}
                        style={[
                          styles.ocrActionButton,
                          isBusy && styles.ocrActionButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="image-outline"
                          size={17}
                          color={colors.accent}
                        />
                        <Text style={styles.ocrActionButtonText}>Gallery</Text>
                      </TouchableOpacity>
                    </View>

                    {isOcrPending ? (
                      <View style={styles.ocrLoadingRow}>
                        <ActivityIndicator size="small" color={colors.accent} />
                        <Text style={styles.ocrLoadingText}>
                          Extracting text from image...
                        </Text>
                      </View>
                    ) : null}

                    {ocrMeta && !isOcrPending ? (
                      <View style={styles.ocrSuccessStrip}>
                        {ocrImageUri ? (
                          <Image
                            source={{ uri: ocrImageUri }}
                            style={styles.ocrThumb}
                          />
                        ) : null}
                        <View style={styles.ocrSuccessCopy}>
                          <Text style={styles.ocrSuccessTitle}>
                            Text extracted
                          </Text>
                          <Text style={styles.ocrSuccessSub}>
                            {`${Math.round((ocrMeta.confidence || 0) * 100)}% confidence`}
                            {ocrMeta.language_detected
                              ? ` · ${ocrMeta.language_detected.toUpperCase()}`
                              : ""}
                          </Text>
                        </View>
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={handleDismissOcrMeta}
                          hitSlop={8}
                          style={styles.ocrDismissBtn}
                        >
                          <MaterialCommunityIcons
                            name="close"
                            size={17}
                            color={colors.textMuted}
                          />
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>

                  <TextInput
                    value={answerText}
                    onChangeText={(text) => {
                      setAnswerText(text);
                    }}
                    editable={!isBusy}
                    multiline
                    textAlignVertical="top"
                    placeholder="Write your full answer here for rubric marking and feedback..."
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, styles.answerInput]}
                  />
                </View>

                {/* Optional Context Disclosure */}
                <View style={styles.disclosureCard}>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    disabled={isBusy}
                    onPress={() => setShowOptional((prev) => !prev)}
                    style={styles.optionalToggle}
                  >
                    <View style={styles.optionalHeaderText}>
                      <Text style={styles.optionalToggleTitle}>
                        Topic & Marking Criteria
                      </Text>
                      <Text
                        style={[
                          styles.optionalToggleSub,
                          hasOptionalContext && styles.optionalActiveSub,
                        ]}
                      >
                        {hasOptionalContext
                          ? "Active"
                          : "Optional rubric context"}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name={showOptional ? "chevron-up" : "chevron-down"}
                      size={22}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>

                  {showOptional ? (
                    <View style={styles.optionalFields}>
                      <Text style={styles.fieldLabel}>Topic tag</Text>
                      <TextInput
                        value={topicTag}
                        onChangeText={(text) => {
                          setTopicTag(text);
                        }}
                        editable={!isBusy}
                        placeholder="e.g. Pakistan Movement"
                        placeholderTextColor={colors.textMuted}
                        style={styles.input}
                      />

                      <Text style={[styles.fieldLabel, styles.fieldSpacing]}>
                        Marking criteria
                      </Text>
                      <TextInput
                        value={markingCriteria}
                        onChangeText={(text) => {
                          setMarkingCriteria(text);
                        }}
                        editable={!isBusy}
                        multiline
                        textAlignVertical="top"
                        placeholder="e.g. Knowledge and explanation"
                        placeholderTextColor={colors.textMuted}
                        style={[styles.input, styles.criteriaInput]}
                      />
                    </View>
                  ) : null}
                </View>

                {/* Submit CTA */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={!canSubmit}
                  onPress={handleSubmit}
                  style={[
                    styles.primaryButton,
                    !canSubmit && styles.primaryButtonDisabled,
                  ]}
                >
                  {isPending ? (
                    <>
                      <ActivityIndicator
                        size="small"
                        color={colors.buttonText}
                      />
                      <Text style={styles.primaryButtonText}>
                        Evaluating answer...
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      Evaluate Answer
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.disclaimerRow}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.disclaimerText}>
                    Provisional marks for practice only.
                  </Text>
                </View>

                {isPending ? (
                  <Text style={styles.loadingHint}>
                    Evaluation may take up to a minute.
                  </Text>
                ) : null}
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 48,
    },
    card: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    kicker: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
      marginBottom: 14,
    },
    kickerNoMargin: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    fieldLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
      marginBottom: 9,
    },
    fieldSpacing: {
      marginTop: 16,
    },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    labelMeta: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    divider: {
      height: 1,
      backgroundColor: colors.rowDivider,
      marginVertical: 16,
    },
    subjectWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    subjectPill: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    subjectPillSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    subjectPillText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    subjectPillTextSelected: {
      color: colors.buttonText,
      fontWeight: "700",
    },
    marksHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    marksTitle: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "700",
    },
    marksSub: {
      color: colors.textMuted,
      fontSize: 11.5,
      marginTop: 2,
    },
    stepperGroup: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
    },
    stepperBtn: {
      width: 38,
      height: 36,
      alignItems: "center",
      justifyContent: "center",
    },
    stepperBtnDisabled: {
      opacity: 0.4,
    },
    stepperDivider: {
      width: 1,
      height: 20,
      backgroundColor: colors.cardBorder,
    },
    stepperValue: {
      minWidth: 40,
      textAlign: "center",
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
    },
    presetRow: {
      flexDirection: "row",
      gap: 7,
    },
    presetPill: {
      flex: 1,
      minHeight: 36,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    presetPillSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    presetPillText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    presetPillTextSelected: {
      color: colors.accent,
      fontWeight: "700",
    },
    input: {
      minHeight: 46,
      paddingHorizontal: 13,
      paddingVertical: 11,
      borderRadius: 12,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      color: colors.textPrimary,
      fontSize: 14,
      lineHeight: 20,
    },
    questionInput: {
      minHeight: 84,
    },
    answerInput: {
      minHeight: 152,
      lineHeight: 21,
    },
    criteriaInput: {
      minHeight: 76,
    },
    ocrToolbar: {
      padding: 12,
      marginBottom: 12,
      borderRadius: 13,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      gap: 10,
    },
    ocrHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    ocrTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    segmentedTrack: {
      flexDirection: "row",
      alignItems: "center",
      padding: 3,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      gap: 3,
    },
    segmentItem: {
      flex: 1,
      minHeight: 31,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 7,
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: "transparent",
    },
    segmentItemSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    segmentText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "600",
    },
    segmentTextSelected: {
      color: colors.accent,
      fontWeight: "700",
    },
    ocrButtonsRow: {
      flexDirection: "row",
      gap: 8,
    },
    ocrActionButton: {
      flex: 1,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    ocrActionButtonDisabled: {
      opacity: 0.5,
    },
    ocrActionButtonText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
    },
    ocrLoadingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingTop: 2,
    },
    ocrLoadingText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "500",
    },
    ocrSuccessStrip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 8,
      borderRadius: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    ocrThumb: {
      width: 36,
      height: 36,
      borderRadius: 7,
      backgroundColor: colors.surfaceAlt,
    },
    ocrSuccessCopy: {
      flex: 1,
    },
    ocrSuccessTitle: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    ocrSuccessSub: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 1,
    },
    ocrDismissBtn: {
      padding: 4,
    },
    disclosureCard: {
      padding: 15,
      marginBottom: 18,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
        },
        android: { elevation: 1 },
      }),
    },
    optionalToggle: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    optionalHeaderText: {
      flex: 1,
    },
    optionalToggleTitle: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "700",
    },
    optionalToggleSub: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    optionalActiveSub: {
      color: colors.accent,
      fontWeight: "600",
    },
    optionalFields: {
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    primaryButtonDisabled: {
      opacity: 0.5,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "700",
      letterSpacing: 0.2,
    },
    disclaimerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginTop: 12,
    },
    disclaimerText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "500",
    },
    loadingHint: {
      color: colors.textSecondary,
      fontSize: 12,
      textAlign: "center",
      marginTop: 8,
    },
  });
