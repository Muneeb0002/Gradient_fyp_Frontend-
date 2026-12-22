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
              subtitle="Get AI rubric marking and detailed feedback."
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
                {/* Subject & Marks Card */}
                <View style={styles.card}>
                  <Text style={styles.label}>Subject</Text>
                  <View style={styles.chipWrap}>
                    {ASSESSMENT_SUBJECTS.map((item) => {
                      const selected = subject === item.value;
                      return (
                        <TouchableOpacity
                          key={item.value}
                          activeOpacity={0.8}
                          disabled={isBusy}
                          onPress={() => {
                            setSubject(item.value);
                          }}
                          style={[
                            styles.chip,
                            selected && styles.chipSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              selected && styles.chipTextSelected,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <View style={[styles.marksHeader, styles.sectionSpacing]}>
                    <Text style={styles.labelNoMargin}>Marks available</Text>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={isBusy || marksAvailable <= 1}
                        onPress={() => adjustMarks(-1)}
                        style={[
                          styles.stepperButton,
                          (isBusy || marksAvailable <= 1) &&
                            styles.stepperButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="minus"
                          size={18}
                          color={
                            isBusy || marksAvailable <= 1
                              ? colors.textMuted
                              : colors.textPrimary
                          }
                        />
                      </TouchableOpacity>
                      <Text style={styles.stepperValue}>{marksAvailable}</Text>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={isBusy || marksAvailable >= 100}
                        onPress={() => adjustMarks(1)}
                        style={[
                          styles.stepperButton,
                          (isBusy || marksAvailable >= 100) &&
                            styles.stepperButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="plus"
                          size={18}
                          color={
                            isBusy || marksAvailable >= 100
                              ? colors.textMuted
                              : colors.textPrimary
                          }
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.chipWrapNoMargin}>
                    {MARKS_PRESETS.map((mark) => {
                      const selected = marksAvailable === mark;
                      return (
                        <TouchableOpacity
                          key={mark}
                          activeOpacity={0.8}
                          disabled={isBusy}
                          onPress={() => {
                            setMarksAvailable(mark);
                          }}
                          style={[
                            styles.chip,
                            styles.markChip,
                            selected && styles.chipSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              selected && styles.chipTextSelected,
                            ]}
                          >
                            {mark}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Question & Answer Card */}
                <View style={styles.card}>
                  <Text style={styles.label}>Question</Text>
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

                  <Text style={[styles.label, styles.sectionSpacing]}>
                    Your answer
                  </Text>

                  {/* Scan / Upload Answer (OCR) */}
                  <View style={styles.ocrBox}>
                    <View style={styles.ocrHeaderRow}>
                      <MaterialCommunityIcons
                        name="text-recognition"
                        size={17}
                        color={colors.accent}
                      />
                      <Text style={styles.ocrTitle}>
                        Scan handwritten or printed answer
                      </Text>
                    </View>

                    <View style={styles.ocrModeRow}>
                      {OCR_MODES.map((item) => {
                        const selected = ocrMode === item.value;
                        return (
                          <TouchableOpacity
                            key={item.value}
                            activeOpacity={0.8}
                            disabled={isBusy}
                            onPress={() => {
                              setOcrMode(item.value);
                            }}
                            style={[
                              styles.ocrModeChip,
                              selected && styles.chipSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.ocrModeChipText,
                                selected && styles.chipTextSelected,
                              ]}
                            >
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.ocrButtonsRow}>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        disabled={isBusy}
                        onPress={() => handlePickOcrImage("camera")}
                        style={[
                          styles.ocrActionButton,
                          isBusy && styles.ocrActionButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="camera-outline"
                          size={18}
                          color={colors.accent}
                        />
                        <Text style={styles.ocrActionButtonText}>Camera</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        disabled={isBusy}
                        onPress={() => handlePickOcrImage("gallery")}
                        style={[
                          styles.ocrActionButton,
                          isBusy && styles.ocrActionButtonDisabled,
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="image-outline"
                          size={18}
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
                            Extracted text added
                          </Text>
                          <Text style={styles.ocrSuccessSub}>
                            {`${Math.round((ocrMeta.confidence || 0) * 100)}% confidence`}
                            {ocrMeta.language_detected
                              ? ` · ${ocrMeta.language_detected.toUpperCase()}`
                              : ""}
                          </Text>
                        </View>
                        <TouchableOpacity
                          activeOpacity={0.75}
                          onPress={handleDismissOcrMeta}
                          hitSlop={8}
                        >
                          <MaterialCommunityIcons
                            name="close-circle-outline"
                            size={20}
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
                    placeholder="Write your full answer here for AI marking and feedback..."
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, styles.answerInput]}
                  />
                </View>

                {/* Optional Fields Accordion */}
                <View style={styles.card}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={isBusy}
                    onPress={() => setShowOptional((prev) => !prev)}
                    style={styles.optionalToggle}
                  >
                    <Text style={styles.optionalToggleText}>
                      Optional: Topic & Marking Criteria
                    </Text>
                    <MaterialCommunityIcons
                      name={showOptional ? "chevron-up" : "chevron-down"}
                      size={22}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>

                  {showOptional ? (
                    <View style={styles.optionalFields}>
                      <Text style={styles.label}>Topic tag</Text>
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

                      <Text style={[styles.label, styles.sectionSpacing]}>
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

                {/* Provisional Notice */}
                <View style={styles.infoNotice}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={18}
                    color={colors.accent}
                  />
                  <Text style={styles.infoNoticeText}>
                    AI assessment marks are provisional and meant for practice.
                  </Text>
                </View>

                {/* Submit Button */}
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
                    <>
                      <MaterialCommunityIcons
                        name="file-check-outline"
                        size={20}
                        color={colors.buttonText}
                      />
                      <Text style={styles.primaryButtonText}>
                        Evaluate answer
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                {isPending ? (
                  <Text style={styles.loadingHint}>
                    AI marking may take up to a minute.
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
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    card: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
      marginBottom: 10,
    },
    labelNoMargin: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    sectionSpacing: {
      marginTop: 18,
    },
    chipWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    chipWrapNoMargin: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 10,
    },
    chip: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    markChip: {
      minWidth: 46,
      alignItems: "center",
    },
    chipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    chipTextSelected: {
      color: colors.accent,
    },
    marksHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    stepperButton: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stepperButtonDisabled: {
      opacity: 0.45,
    },
    stepperValue: {
      minWidth: 28,
      textAlign: "center",
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
    },
    input: {
      minHeight: 46,
      paddingHorizontal: 13,
      paddingVertical: 10,
      borderRadius: 13,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      color: colors.textPrimary,
      fontSize: 13.5,
    },
    questionInput: {
      minHeight: 78,
    },
    answerInput: {
      minHeight: 136,
    },
    criteriaInput: {
      minHeight: 72,
    },
    optionalToggle: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    optionalToggleText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    optionalFields: {
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    infoNotice: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      padding: 13,
      marginBottom: 18,
      borderRadius: 14,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    infoNoticeText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: "600",
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    primaryButtonDisabled: {
      opacity: 0.55,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 15,
      fontWeight: "800",
    },
    loadingHint: {
      color: colors.textMuted,
      fontSize: 12,
      textAlign: "center",
      marginTop: 10,
    },
    ocrBox: {
      padding: 12,
      marginBottom: 12,
      borderRadius: 14,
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
      fontWeight: "700",
    },
    ocrModeRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    ocrModeChip: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    ocrModeChipText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
    },
    ocrButtonsRow: {
      flexDirection: "row",
      gap: 10,
    },
    ocrActionButton: {
      flex: 1,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 11,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    ocrActionButtonDisabled: {
      opacity: 0.5,
    },
    ocrActionButtonText: {
      color: colors.accent,
      fontSize: 12.5,
      fontWeight: "800",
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
      fontWeight: "600",
    },
    ocrSuccessStrip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 9,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    ocrThumb: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
    },
    ocrSuccessCopy: {
      flex: 1,
    },
    ocrSuccessTitle: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "800",
    },
    ocrSuccessSub: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 2,
    },
  });
