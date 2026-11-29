import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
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
import PrimaryButton from "../../components/auth/PrimaryButton";
import AppDecor from "../../components/shared/AppDecor";
import AppLoader from "../../components/shared/AppLoader";
import QuestionInput from "../../components/shared/QuestionInput";
import ScreenHeader from "../../components/shared/ScreenHeader";
import SectionCard from "../../components/shared/SectionCard";
import ThemedMessageModal from "../../components/shared/ThemedMessageModal";
import { openSubjectResult } from "../../lib/subjectNavigation";
import { useAskAI } from "../../src/hooks/useAskAI.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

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
            <ScreenHeader
              onBack={() => router.back()}
              title="History - Theory"
              subtitle="Text-based structure with marks: 4 / 7 / 14"
              icon="book-open-page-variant"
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
                  <Text style={styles.guidelinesTitle}>Syllabus & Guidance</Text>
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
                    To get the best examiner analysis, please follow these guidelines:
                  </Text>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Scope: </Text>
                      Strictly O-Level Pakistan Studies History (2059/01, 1500 to present Subcontinent/Pakistan).
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Topics: </Text>
                      Mughal Empire decline, British rule, reform movements (Shah Waliullah), Pakistan Movement, and post-1947 events.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineText}>
                      <Text style={styles.boldLabel}>Avoid: </Text>
                      General knowledge, geography, math, science, or unrelated global history.
                    </Text>
                  </View>

                  <View style={styles.guidelineRow}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.accent} style={styles.guidelineIcon} />
                    <Text style={styles.guidelineNote}>
                      <Text style={{ fontWeight: "700" }}>AI Policy: </Text>
                      Queries outside Pakistan Studies History (2059/01) will be rejected by the examiner.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.card}>
              <SectionCard label="Your question" icon="pencil-outline">
                <QuestionInput
                  hideLabel
                  value={question}
                  onChangeText={setQuestion}
                  placeholder="Ask anything about history..."
                />
              </SectionCard>

              <Text style={styles.marksLabel}>Marks (answer length)</Text>

              <View style={styles.marksRow}>
                {[4, 7, 14].map((m) => (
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

              {isPending ? (
                <AppLoader
                  compact
                  title="Generating answer"
                  subtitle="AI is preparing your model answer…"
                />
              ) : null}

              <PrimaryButton
                title={isPending ? "Generating..." : "Generate answer"}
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
    marksLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      marginTop: 6,
      marginBottom: 10,
    },
    marksRow: { flexDirection: "row", marginBottom: 8 },
    markChip: {
      paddingVertical: 12,
      borderRadius: 14,
      alignItems: "center",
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
