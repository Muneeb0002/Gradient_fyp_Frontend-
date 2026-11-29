import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import McqResultView from "../../../components/economics/McqResultView";
import AppDecor from "../../../components/shared/AppDecor";
import ScreenHeader from "../../../components/shared/ScreenHeader";
import SectionCard from "../../../components/shared/SectionCard";
import SubjectResultActions from "../../../components/shared/SubjectResultActions";
import Typography from "../../../constants/Typography";
import { getMcqSession } from "../../../lib/economicsMcqSession";
import { backToSubjectHub } from "../../../lib/subjectNavigation";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";

export default function EconomicsPaperOneResultScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [session, setSession] = useState(null);

  useFocusEffect(
    useCallback(() => {
      setSession(null);
      getMcqSession().then(setSession);
    }, [])
  );

  if (session === null) {
    return (
      <View style={styles.centerScreen}>
        <Text style={{ color: colors.textMuted }}>Loading result…</Text>
      </View>
    );
  }

  const mode = session?.mode ?? "text";
  const question = session?.question ?? "";
  const imageUri = session?.imageUri ?? "";
  const result = session?.apiResult ?? null;

  if (!result) {
    return (
      <View style={styles.centerScreen}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={colors.textMuted} />
        <Text style={styles.errorText}>
          No result found.{"\n"}Please go back and try again.
        </Text>
      </View>
    );
  }

  const modeLabel =
    mode === "image" ? "Image" : mode === "both" ? "Text + image" : "Text";

  const showQuestionText = !!question.trim() && (mode === "text" || mode === "both");
  const showQuestionImage = !!imageUri && (mode === "image" || mode === "both");

  return (
    <LinearGradient
      colors={[colors.backgroundStart, colors.backgroundMiddle, colors.backgroundEnd]}
      style={{ flex: 1 }}
    >
      <AppDecor />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <ScreenHeader
            onBack={() => backToSubjectHub(router, "economics")}
            title="MCQ explained"
            subtitle={`Paper 1 · ${modeLabel}`}
            icon="check-decagram-outline"
            compact
          />

          {showQuestionImage ? (
            <SectionCard label="Your question image" icon="image-outline">
              <View style={styles.imageWrap}>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.questionImage}
                  resizeMode="contain"
                />
              </View>
            </SectionCard>
          ) : null}

          {showQuestionText ? (
            <SectionCard
              label="Your question"
              icon="comment-question-outline"
              style={showQuestionImage ? styles.gap : undefined}
            >
              <Text style={styles.questionText}>{question}</Text>
            </SectionCard>
          ) : null}

          {!showQuestionText && !showQuestionImage ? (
            <View style={styles.emptyPrompt}>
              <MaterialCommunityIcons
                name="comment-question-outline"
                size={28}
                color={colors.textMuted}
              />
              <Text style={styles.emptyPromptText}>No question details saved.</Text>
            </View>
          ) : null}

          <View style={styles.resultWrap}>
            <McqResultView result={result} />
          </View>

          <SubjectResultActions
            subject="economics"
            inputHref="/economics/paper-1"
            anotherTitle="Explain Another MCQ"
          />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    centerScreen: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.backgroundStart,
    },
    errorText: {
      color: colors.textMuted,
      marginTop: 12,
      textAlign: "center",
      paddingHorizontal: 32,
    },
    scroll: { paddingHorizontal: 22, paddingBottom: 48, paddingTop: 8 },
    imageWrap: {
      borderRadius: 14,
      overflow: "hidden",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    questionImage: { width: "100%", height: 220 },
    gap: { marginTop: 14 },
    questionText: { color: colors.textSecondary, ...Typography.bodySmall, lineHeight: 22 },
    emptyPrompt: { alignItems: "center", paddingVertical: 20, marginBottom: 8 },
    emptyPromptText: { color: colors.textMuted, marginTop: 8, fontSize: 14 },
    resultWrap: { marginTop: 8 },
  });
