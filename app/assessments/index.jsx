import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
import {
  ASSESSMENT_MARKS_PRESETS,
  getWritingMinutesForMarks,
  UPLOAD_GRACE_SECONDS,
} from "../../constants/assessmentQuestions";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { formatMathText } from "../../lib/formatMathText";
import {
  ASSESSMENT_SUBJECTS,
  generateAssessmentQuestion,
} from "../../src/assessments.api.js";
import { useEvaluateAssessment } from "../../src/hooks/useAssessments";
import { useOcrExtract } from "../../src/hooks/useOcrExtract";
import { MAX_OCR_IMAGE_BYTES } from "../../src/ocr.api.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { toast } from "../../src/store/useToastStore";

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function AnswerAssessmentScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [subject, setSubject] = useState("history");
  const [topicInput, setTopicInput] = useState("");
  const [marksAvailable, setMarksAvailable] = useState(4);
  const [assignedItem, setAssignedItem] = useState(null);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [examPhase, setExamPhase] = useState("setup"); // setup | writing | grace | timeout_zero
  const [secondsLeft, setSecondsLeft] = useState(
    getWritingMinutesForMarks(4) * 60
  );
  const [answerText, setAnswerText] = useState("");
  const [result, setResult] = useState(null);

  const [ocrMeta, setOcrMeta] = useState(null);
  const [ocrImageUri, setOcrImageUri] = useState("");
  const [invalidImageAttempts, setInvalidImageAttempts] = useState(0);

  const { mutate, isPending } = useEvaluateAssessment();
  const { mutate: extractOcr, isPending: isOcrPending } = useOcrExtract();

  const isBusy = isPending || isOcrPending;
  const writingMinutes = getWritingMinutesForMarks(marksAvailable);
  const canSubmit = Boolean(answerText.trim()) && !isBusy;

  const wordCount = answerText.trim()
    ? answerText.trim().split(/\s+/).length
    : 0;

  const handleSelectSubject = (nextSubject) => {
    setSubject(nextSubject);
  };

  const handleSelectMarks = (nextMarks) => {
    setMarksAvailable(nextMarks);
  };

  const handleStartExam = async () => {
    if (isGeneratingQuestion) return;
    setIsGeneratingQuestion(true);

    try {
      const generated = await generateAssessmentQuestion({
        subject,
        marks_available: marksAvailable,
        topic: topicInput,
      });
      setAssignedItem({
        topic: generated.topic_tag || topicInput.trim() || "General",
        question: formatMathText(generated.question_text),
      });
      setAnswerText("");
      setOcrMeta(null);
      setOcrImageUri("");
      setInvalidImageAttempts(0);
      setResult(null);
      setSecondsLeft(getWritingMinutesForMarks(marksAvailable) * 60);
      setExamPhase("writing");
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "Could not generate question for this subject/topic."
      );
      toast.error(message, { title: "Cannot start assessment" });
    } finally {
      setIsGeneratingQuestion(false);
    }
  };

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
        quality: 0.5,
        exif: false,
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
          mode: "handwriting",
        },
        {
          onSuccess: (ocrResult) => {
            const extracted = String(ocrResult?.raw_text ?? "").trim();
            const extractedWords = extracted ? extracted.split(/\s+/).length : 0;
            const hasMathEquation = /\d/.test(extracted) && /[=+\-*/]/.test(extracted);
            const isValidAnswer =
              extracted.length >= 6 && (extractedWords >= 3 || hasMathEquation);
            if (!isValidAnswer) {
              setOcrImageUri("");
              setOcrMeta(null);
              const nextAttempts = invalidImageAttempts + 1;
              setInvalidImageAttempts(nextAttempts);
              if (nextAttempts >= 2) {
                setExamPhase("invalid_zero");
                toast.error("Two invalid images uploaded. Assessment marked 0.", {
                  title: "Marked 0",
                });
              } else {
                toast.error(
                  "No valid answer text detected. Try again with a different handwritten image (1 attempt left).",
                  { title: "Invalid image" }
                );
              }
              return;
            }
            setInvalidImageAttempts(0);
            setAnswerText((prev) => {
              const existing = prev.trim();
              return existing ? `${prev}\n\n${extracted}` : extracted;
            });
            setOcrMeta({
              confidence: ocrResult.confidence,
              language_detected: ocrResult.language_detected,
              processing_time_ms: ocrResult.processing_time_ms,
            });
            toast.success("Text extracted from image — you can submit anytime!", {
              title: "OCR complete",
            });
          },
          onError: (err) => {
            const status = err?.response?.status;
            if (status && status >= 400 && status < 500) {
              setOcrImageUri("");
              setOcrMeta(null);
              const nextAttempts = invalidImageAttempts + 1;
              setInvalidImageAttempts(nextAttempts);
              if (nextAttempts >= 2) {
                setExamPhase("invalid_zero");
                toast.error("Two invalid images uploaded. Assessment marked 0.", {
                  title: "Marked 0",
                });
                return;
              }
              toast.error(
                "Invalid image file. Try again with a different handwritten image (1 attempt left).",
                { title: "Invalid image" }
              );
              return;
            }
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

  const handleSubmit = useCallback(() => {
    const cleanQuestion = String(assignedItem?.question ?? "").trim();
    const cleanAnswer = answerText.trim();

    if (!cleanQuestion || !cleanAnswer || isPending) {
      return;
    }

    mutate(
      {
        subject,
        question_text: cleanQuestion,
        answer_text: cleanAnswer,
        marks_available: marksAvailable,
        topic_tag: assignedItem?.topic || "",
      },
      {
        onSuccess: (assessment) => {
          toast.success("Answer evaluated!", { title: "Assessment ready" });
          setExamPhase("setup");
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
  }, [answerText, assignedItem, isPending, marksAvailable, mutate, subject]);

  const submitRef = useRef(handleSubmit);
  submitRef.current = handleSubmit;

  useEffect(() => {
    if (result) return;
    if (examPhase !== "writing" && examPhase !== "grace") return;
    if (isPending) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [examPhase, isPending, result]);

  useEffect(() => {
    if (result || secondsLeft > 0) return;

    if (examPhase === "writing") {
      if (answerText.trim() && !isOcrPending) {
        submitRef.current();
      } else {
        setExamPhase("grace");
        setSecondsLeft(UPLOAD_GRACE_SECONDS);
        toast.info("Writing time ended! 30 seconds left to upload your photo.", {
          title: "Upload now",
        });
      }
      return;
    }

    if (examPhase === "grace") {
      if (isOcrPending) return;
      if (answerText.trim()) {
        submitRef.current();
      } else {
        setExamPhase("timeout_zero");
      }
    }
  }, [answerText, examPhase, isOcrPending, result, secondsLeft]);

  const handleEditAndRetry = () => {
    setResult(null);
    setExamPhase("setup");
  };

  const handleNewAssessment = () => {
    setAnswerText("");
    setOcrMeta(null);
    setOcrImageUri("");
    setInvalidImageAttempts(0);
    setResult(null);
    setAssignedItem(null);
    setExamPhase("setup");
  };

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <ScreenHeader
            onBack={() => router.back()}
            title="Answer Assessment"
            subtitle="Timed handwritten exam with AI rubric marking."
            icon="file-check-outline"
          />

          {result ? (
            <AssessmentResultCard
              assessment={result}
              onEditAndRetry={handleEditAndRetry}
              onNewAssessment={handleNewAssessment}
            />
          ) : examPhase === "timeout_zero" || examPhase === "invalid_zero" ? (
            <View style={styles.card}>
              <View style={styles.timeoutIconBox}>
                <MaterialCommunityIcons
                  name={
                    examPhase === "invalid_zero"
                      ? "alert-circle-outline"
                      : "timer-off-outline"
                  }
                  size={34}
                  color={colors.danger}
                />
              </View>
              <Text style={styles.timeoutTitle}>
                {examPhase === "invalid_zero"
                  ? "Invalid Images — 0 Marks"
                  : "Time Expired — 0 Marks"}
              </Text>
              <Text style={styles.timeoutText}>
                {examPhase === "invalid_zero"
                  ? "Two invalid or unreadable images were uploaded. Please try again with a clear handwritten answer."
                  : "You didn't submit any answer within the allowed time and 30s upload window."}
              </Text>
              <View style={styles.timeoutScoreBadge}>
                <Text style={styles.timeoutScoreText}>
                  Score: 0 / {marksAvailable}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleNewAssessment}
                style={[styles.primaryButton, { width: "100%", marginTop: 16 }]}
              >
                <Text style={styles.primaryButtonText}>
                  Try Another Question
                </Text>
              </TouchableOpacity>
            </View>
          ) : examPhase === "setup" ? (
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
                        onPress={() => handleSelectSubject(item.value)}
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
                    <Text style={styles.marksTitle}>Marks & Exam Time</Text>
                    <Text style={styles.marksSub}>
                      {writingMinutes} min writing + 30s upload window
                    </Text>
                  </View>
                  <View style={styles.timeBadge}>
                    <MaterialCommunityIcons
                      name="timer-outline"
                      size={15}
                      color={colors.accent}
                    />
                    <Text style={styles.timeBadgeText}>
                      {writingMinutes} min
                    </Text>
                  </View>
                </View>

                <View style={styles.presetRow}>
                  {ASSESSMENT_MARKS_PRESETS.map((mark) => {
                    const selected = marksAvailable === mark;
                    return (
                      <TouchableOpacity
                        key={mark}
                        activeOpacity={0.78}
                        onPress={() => handleSelectMarks(mark)}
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
                          {mark} marks
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.divider} />

                <Text style={styles.fieldLabel}>Topic (optional)</Text>
                <TextInput
                  value={topicInput}
                  onChangeText={setTopicInput}
                  editable={!isGeneratingQuestion}
                  placeholder="e.g. Khilafat, Rivers, Algebra, Inflation"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isGeneratingQuestion}
                onPress={() => {
                  void handleStartExam();
                }}
                style={[
                  styles.primaryButton,
                  isGeneratingQuestion && styles.primaryButtonDisabled,
                ]}
              >
                {isGeneratingQuestion ? (
                  <>
                    <ActivityIndicator size="small" color={colors.buttonText} />
                    <Text style={styles.primaryButtonText}>
                      Generating question...
                    </Text>
                  </>
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="play-circle-outline"
                      size={20}
                      color={colors.buttonText}
                    />
                    <Text style={styles.primaryButtonText}>
                      Start Timed Assessment ({writingMinutes}m)
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Active Timer + Question Card */}
              <View style={styles.card}>
                <View style={styles.labelRow}>
                  <View style={styles.examMetaBadge}>
                    <Text style={styles.examMetaText}>
                      {marksAvailable} Marks
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.timerPill,
                      (examPhase === "grace" || secondsLeft <= 30) &&
                        styles.timerPillUrgent,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="timer-outline"
                      size={16}
                      color={
                        examPhase === "grace" || secondsLeft <= 30
                          ? colors.danger
                          : colors.accent
                      }
                    />
                    <Text
                      style={[
                        styles.timerPillText,
                        (examPhase === "grace" || secondsLeft <= 30) &&
                          styles.timerPillTextUrgent,
                      ]}
                    >
                      {examPhase === "grace"
                        ? `Upload: ${secondsLeft}s`
                        : formatClock(secondsLeft)}
                    </Text>
                  </View>
                </View>

                {examPhase === "grace" ? (
                  <View style={styles.graceBanner}>
                    <MaterialCommunityIcons
                      name="alert-circle-outline"
                      size={16}
                      color={colors.danger}
                    />
                    <Text style={styles.graceBannerText}>
                      Writing time is over! Upload your handwritten answer
                      within {secondsLeft}s.
                    </Text>
                  </View>
                ) : null}

                <Text style={styles.assignedQuestionText}>
                  {assignedItem?.question}
                </Text>

                <View style={styles.divider} />

                <View style={styles.labelRow}>
                  <Text style={styles.kickerNoMargin}>
                    Upload Handwritten Answer
                  </Text>
                  <Text style={styles.labelMeta}>
                    {wordCount} {wordCount === 1 ? "word" : "words"}
                  </Text>
                </View>

                {/* Handwritten Photo Upload (OCR) Toolbar */}
                <View style={styles.ocrToolbar}>
                  <View style={styles.ocrHeaderRow}>
                    <MaterialCommunityIcons
                      name="camera-document"
                      size={16}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.ocrTitle}>
                      Handwritten paper photo (Camera only)
                    </Text>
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
                        size={18}
                        color={colors.accent}
                      />
                      <Text style={styles.ocrActionButtonText}>
                        Take Photo of Handwritten Answer
                      </Text>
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

                  {answerText.trim() ? (
                    <View style={styles.extractedPreviewBox}>
                      <Text style={styles.extractedPreviewLabel}>
                        Extracted Answer Preview
                      </Text>
                      <Text style={styles.extractedPreviewText}>
                        {answerText}
                      </Text>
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
                      Submit & Evaluate Answer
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
    timeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    timeBadgeText: {
      color: colors.accent,
      fontSize: 12.5,
      fontWeight: "800",
    },
    shuffleBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    shuffleBtnText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "700",
    },
    assignedQuestionText: {
      color: colors.textPrimary,
      fontSize: 15.5,
      fontWeight: "700",
      lineHeight: 23,
      marginTop: 6,
    },
    assignedTopicText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 8,
    },
    examMetaBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    examMetaText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "800",
    },
    timerPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    timerPillUrgent: {
      backgroundColor: "rgba(239, 68, 68, 0.12)",
      borderColor: "rgba(239, 68, 68, 0.35)",
    },
    timerPillText: {
      color: colors.accent,
      fontSize: 13.5,
      fontWeight: "800",
    },
    timerPillTextUrgent: {
      color: colors.danger,
    },
    graceBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 10,
      borderRadius: 12,
      backgroundColor: "rgba(239, 68, 68, 0.10)",
      borderWidth: 1,
      borderColor: "rgba(239, 68, 68, 0.30)",
      marginTop: 8,
      marginBottom: 6,
    },
    graceBannerText: {
      flex: 1,
      color: colors.danger,
      fontSize: 12.5,
      fontWeight: "700",
      lineHeight: 17,
    },
    extractedPreviewBox: {
      marginTop: 12,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    extractedPreviewLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      marginBottom: 4,
    },
    extractedPreviewText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      lineHeight: 20,
    },
    timeoutIconBox: {
      alignSelf: "center",
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: "rgba(239, 68, 68, 0.12)",
      borderWidth: 1,
      borderColor: "rgba(239, 68, 68, 0.30)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    timeoutTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
      textAlign: "center",
    },
    timeoutText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      textAlign: "center",
      marginTop: 6,
    },
    timeoutScoreBadge: {
      alignSelf: "center",
      marginTop: 14,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: "rgba(239, 68, 68, 0.12)",
      borderWidth: 1,
      borderColor: "rgba(239, 68, 68, 0.30)",
    },
    timeoutScoreText: {
      color: colors.danger,
      fontSize: 14,
      fontWeight: "800",
    },
  });
