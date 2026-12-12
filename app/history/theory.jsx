import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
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
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import QuestionInput from "../../components/shared/QuestionInput";
import ThemedMessageModal from "../../components/shared/ThemedMessageModal";
import { openSubjectResult } from "../../lib/subjectNavigation";
import { useAskAI } from "../../src/hooks/useAskAI.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const MARK_OPTIONS = [
  { value: 4, label: "4 Marks", hint: "Short Answer\n(PEE)" },
  { value: 7, label: "7 Marks", hint: "Explain /\nFactors" },
  { value: 14, label: "14 Marks", hint: "Detailed Evaluation\n/ Essay" },
];

export default function HistoryTheoryScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [marks, setMarks] = useState(null);
  const [question, setQuestion] = useState("");
  const [dialog, setDialog] = useState(null);
  const [showGuidelines, setShowGuidelines] = useState(true);

  const { mutateAsync, isPending } = useAskAI();

  const handleGenerate = async () => {
    if (!question.trim()) {
      setDialog({
        title: "Missing question",
        message: "Please enter a question first.",
      });
      return;
    }

    if (marks == null) {
      setDialog({
        title: "Select marks",
        message: "Please select marks.",
      });
      return;
    }

    try {
      const prompt = `Question: ${question}\n\nProvide an answer suitable for ${marks} marks.`;
      const result = await mutateAsync({ query: prompt, marks: marks });

      openSubjectResult(router, {
        pathname: "/history/solution",
        params: {
          question: question,
          marks: String(marks),
          mode: "theory",
          answer: result?.answer || result?.response || JSON.stringify(result),
          inputPath: "/history/theory",
        },
      });
    } catch (error) {
      setDialog({
        title: "Something went wrong",
        message: "Failed to generate answer. Please try again.",
      });
      console.error(error);
    }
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
            {/* Top Bar */}
            <View style={styles.topBar}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => router.back()}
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
                O LEVEL PAKISTAN STUDIES (2059/01)
              </Text>
            </View>

            {/* Hero Header */}
            <View style={styles.heroRow}>
              <View style={styles.heroIconCircle}>
                <MaterialCommunityIcons
                  name="book-open-page-variant"
                  size={26}
                  color={colors.buttonText}
                />
              </View>
              <View style={styles.heroTextCol}>
                <Text style={styles.heroTitle}>History: Theory</Text>
                <Text style={styles.heroSubtitle}>
                  Text-based answer structure • Marks: 4 / 7 / 14
                </Text>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>Syllabus 2059/01 • Paper 1</Text>
                </View>
              </View>
            </View>

            {/* Collapsible Syllabus & Guidance Card */}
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
                  <Text style={styles.guidelinesTitle}>Syllabus & Guidance</Text>
                </View>
                <View style={styles.guidelinesHeaderRight}>
                  <View style={styles.syllabusCodeBadge}>
                    <Text style={styles.syllabusCodeText}>2059/01</Text>
                  </View>
                  <MaterialCommunityIcons
                    name={showGuidelines ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.textMuted}
                  />
                </View>
              </Pressable>

              {showGuidelines && (
                <View style={styles.guidelinesContent}>
                  <Text style={styles.guidelinesIntro}>
                    To get the best examiner analysis, please follow these guidelines:
                  </Text>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={16}
                      color={colors.primary}
                      style={styles.guidelineIcon}
                    />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Scope: </Text>
                      Strictly O-Level Pakistan Studies History (2059/01, 1500 to present Subcontinent/Pakistan).
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={16}
                      color={colors.primary}
                      style={styles.guidelineIcon}
                    />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Topics: </Text>
                      Mughal Empire decline, British rule, reform movements (Shah Waliullah), Pakistan Movement, and post-1947 events.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons
                      name="close-circle"
                      size={16}
                      color={colors.danger}
                      style={styles.guidelineIcon}
                    />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Avoid: </Text>
                      General knowledge, geography, math, science, or unrelated global history.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons
                      name="alert-circle-outline"
                      size={16}
                      color={colors.accent}
                      style={styles.guidelineIcon}
                    />
                    <Text style={styles.guidelineNote}>
                      <Text style={{ fontWeight: "700" }}>AI Policy: </Text>
                      Queries outside Pakistan Studies History (2059/01) will be rejected by the examiner.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Question & Target Marks Card */}
            <View style={styles.card}>
              <View style={styles.sectionLabelRow}>
                <MaterialCommunityIcons
                  name="pencil-outline"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.sectionLabelText}>YOUR QUESTION</Text>
              </View>

              <QuestionInput
                hideLabel
                value={question}
                onChangeText={setQuestion}
                placeholder="Ask anything about history... e.g., Why did the Mughal Empire decline after 1707?"
              />

              <Text style={styles.marksLabel}>Target Marks (Answer Length)</Text>

              <View style={styles.marksRow}>
                {MARK_OPTIONS.map((opt) => {
                  const selected = marks === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      activeOpacity={0.82}
                      onPress={() => setMarks(opt.value)}
                      style={styles.markTouch}
                    >
                      <View
                        style={[
                          styles.markChip,
                          selected && styles.markChipActive,
                        ]}
                      >
                        {selected ? (
                          <View style={styles.markCheckBadge}>
                            <MaterialCommunityIcons
                              name="check"
                              size={11}
                              color={colors.buttonText}
                            />
                          </View>
                        ) : null}
                        <Text
                          style={[
                            styles.markChipTitle,
                            selected && styles.markChipTitleActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                        <Text style={styles.markChipHint}>{opt.hint}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {isPending ? (
                <AppLoader
                  compact
                  title="Generating answer"
                  subtitle="AI is preparing your model answer…"
                />
              ) : null}

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={handleGenerate}
                disabled={isPending}
                style={[styles.ctaOuter, isPending && styles.ctaDisabled]}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.ctaGradient}
                >
                  {isPending ? (
                    <>
                      <ActivityIndicator size="small" color={colors.buttonText} />
                      <Text style={styles.ctaText}>Generating...</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.ctaText}>Generate Model Answer</Text>
                      <MaterialCommunityIcons
                        name="star-four-points"
                        size={17}
                        color={colors.buttonText}
                      />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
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
      paddingHorizontal: 20,
      paddingBottom: 48,
      paddingTop: 10,
      flexGrow: 1,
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
    heroPill: {
      alignSelf: "flex-start",
      marginTop: 7,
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
    guidelinesCard: {
      marginBottom: 14,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    guidelinesHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 15,
    },
    guidelinesHeaderLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    guidelinesHeaderRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    guidelinesTitle: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: "700",
    },
    syllabusCodeBadge: {
      paddingVertical: 3,
      paddingHorizontal: 9,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    syllabusCodeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "700",
    },
    guidelinesContent: {
      paddingHorizontal: 15,
      paddingBottom: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.rowDivider,
    },
    guidelinesIntro: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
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
      lineHeight: 17,
    },
    guidelineNote: {
      flex: 1,
      color: colors.accent,
      fontSize: 11.5,
      lineHeight: 16,
    },
    boldLabel: { fontWeight: "700", color: colors.textPrimary },
    card: {
      borderRadius: 22,
      padding: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    sectionLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 10,
    },
    sectionLabelText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.6,
    },
    marksLabel: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: "700",
      marginTop: 8,
      marginBottom: 10,
    },
    marksRow: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 16,
    },
    markTouch: {
      flex: 1,
    },
    markChip: {
      paddingVertical: 11,
      paddingHorizontal: 6,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 72,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1.2,
      borderColor: colors.cardBorder,
      position: "relative",
    },
    markChipActive: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.primary,
    },
    markCheckBadge: {
      position: "absolute",
      top: -6,
      right: -4,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    markChipTitle: {
      color: colors.textPrimary,
      fontWeight: "800",
      fontSize: 13.5,
    },
    markChipTitleActive: {
      color: colors.accent,
    },
    markChipHint: {
      color: colors.textMuted,
      fontSize: 10.5,
      textAlign: "center",
      lineHeight: 13,
      marginTop: 3,
      fontWeight: "500",
    },
    ctaOuter: {
      marginTop: 4,
      borderRadius: 16,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 10,
        },
        android: { elevation: 4 },
      }),
    },
    ctaGradient: {
      height: 54,
      borderRadius: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 20,
    },
    ctaText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "700",
    },
    ctaDisabled: {
      opacity: 0.65,
    },
  });
