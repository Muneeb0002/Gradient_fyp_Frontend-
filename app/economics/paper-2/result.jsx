import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Paper2ResultView from "../../../components/economics/Paper2ResultView";
import AppDecor from "../../../components/shared/AppDecor";
import ScreenHeader from "../../../components/shared/ScreenHeader";
import SectionCard from "../../../components/shared/SectionCard";
import SubjectResultActions from "../../../components/shared/SubjectResultActions";
import Typography from "../../../constants/Typography";
import { getPaper2Session } from "../../../lib/economicsPaper2Session";
import { backToSubjectHub } from "../../../lib/subjectNavigation";
import { useThemeStore, useThemedStyles } from "../../../src/store/useThemeStore";

export default function EconomicsPaperTwoResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const [session, setSession] = useState(null);

  const paramsRef = useRef(params);
  paramsRef.current = params;

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const currentSection = paramsRef.current?.section ?? null;

        if (currentSection === "A" || currentSection === "B") {
          const data = await getPaper2Session(currentSection);
          setSession(data);
          return;
        }

        const a = await getPaper2Session("A");
        const b = await getPaper2Session("B");
        setSession(a || b);
      };

      setSession(null);
      load();
    }, [])
  );

  const section = session?.section ?? "A";
  const inputMode = session?.inputMode ?? "image";
  const query = session?.query ?? "";
  const imageUris = Array.isArray(session?.imageUris) ? session.imageUris : [];
  const apiResult = session?.apiResult;

  let result = null;

  if (Array.isArray(apiResult)) {
    const filtered = apiResult.filter((r) => r?.section === section);
    result =
      filtered.find((item) => item?.detected_parts?.length > 0) ||
      filtered[0] ||
      null;
  } else if (apiResult && typeof apiResult === "object") {
    if (!apiResult.section || apiResult.section === section) {
      result = apiResult;
    }
  }

  if (session === null) {
    return (
      <View style={styles.centerScreen}>
        <Text style={{ color: colors.textMuted }}>Loading result…</Text>
      </View>
    );
  }

  if (!result) {
    return (
      <View style={styles.centerScreen}>
        <MaterialCommunityIcons name="alert-circle-outline" size={40} color={colors.textMuted} />
        <Text style={styles.errorText}>
          No result found for Section {section}.{"\n"}Please go back and try again.
        </Text>
      </View>
    );
  }

  const modeLabel =
    inputMode === "image"
      ? imageUris.length > 1
        ? `${imageUris.length} images`
        : "Image"
      : "Text";

  const showQuery = !!query.trim() && inputMode === "text";
  const showImages = imageUris.length > 0;

  const inputHref =
    section === "B"
      ? "/economics/paper-2/section-b"
      : "/economics/paper-2/section-a";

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
            title="Paper 2 explained"
            subtitle={`Section ${section} · ${modeLabel}`}
            icon="check-decagram-outline"
            compact
          />

          {showImages && (
            <SectionCard
              label={imageUris.length > 1 ? "Your question images" : "Your question image"}
              icon="image-outline"
            >
              <View style={styles.imageStack}>
                {imageUris.map((uri, index) => (
                  <View key={`${uri}-${index}`} style={styles.imageWrap}>
                    {imageUris.length > 1 && (
                      <View style={styles.imageIndex}>
                        <Text style={styles.imageIndexText}>{index + 1}</Text>
                      </View>
                    )}
                    <Image
                      source={{ uri }}
                      style={styles.questionImage}
                      resizeMode="contain"
                    />
                  </View>
                ))}
              </View>
            </SectionCard>
          )}

          {showQuery && (
            <SectionCard
              label="Your question"
              icon="comment-question-outline"
              style={showImages ? styles.gap : undefined}
            >
              <Text style={styles.questionText}>{query}</Text>
            </SectionCard>
          )}

          {!showQuery && !showImages && (
            <View style={styles.emptyPrompt}>
              <MaterialCommunityIcons
                name="comment-question-outline"
                size={28}
                color={colors.textMuted}
              />
              <Text style={styles.emptyPromptText}>No question details saved.</Text>
            </View>
          )}

          <View style={styles.resultWrap}>
            <Paper2ResultView result={result} />
          </View>

          <SubjectResultActions
            subject="economics"
            inputHref={inputHref}
            anotherTitle="Answer Another Question"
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
    scroll: {
      paddingHorizontal: 22,
      paddingBottom: 48,
      paddingTop: 8,
    },
    imageStack: { gap: 12 },
    imageWrap: {
      borderRadius: 16,
      overflow: "hidden",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      position: "relative",
    },
    imageIndex: {
      position: "absolute",
      top: 8,
      left: 8,
      zIndex: 1,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    imageIndexText: {
      color: colors.buttonText,
      fontSize: 12,
      fontWeight: "900",
    },
    questionImage: { width: "100%", height: 220 },
    gap: { marginTop: 14 },
    questionText: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      lineHeight: 22,
    },
    emptyPrompt: {
      alignItems: "center",
      paddingVertical: 20,
      marginBottom: 8,
    },
    emptyPromptText: {
      color: colors.textMuted,
      marginTop: 8,
      fontSize: 14,
    },
    resultWrap: { marginTop: 8 },
  });
