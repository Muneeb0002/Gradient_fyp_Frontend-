import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GeoAnswerCard from "../../components/geography/GeoAnswerCard";
import GeoFeatures from "../../components/geography/GeoFeatures";
import GeoGraph from "../../components/geography/GeoGraph";
import GeoMap from "../../components/geography/GeoMap";
import HistoryAnswerCard from "../../components/history/HistoryAnswerCard";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import SectionCard from "../../components/shared/SectionCard";
import SubjectResultActions from "../../components/shared/SubjectResultActions";
import { backToSubjectHub } from "../../lib/subjectNavigation";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function GeographySolution() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const params = useLocalSearchParams();
  const { answer, marks, imageCount, mode, queryType, inputPath } = params;

  const rawInput = Array.isArray(inputPath) ? inputPath[0] : inputPath;
  const returnInput =
    typeof rawInput === "string" && rawInput.length
      ? rawInput
      : mode === "image"
        ? "/geography/image"
        : "/geography/theory";

  const questionRaw = params.question;
  const question =
    typeof questionRaw === "string"
      ? questionRaw
      : Array.isArray(questionRaw)
        ? questionRaw[0]
        : undefined;

  let parsedFeatures = [];
  try {
    if (params.features) {
      const parsed = JSON.parse(params.features);
      parsedFeatures = Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {
    console.log("Features parse error:", e);
    parsedFeatures = [];
  }

  const modeValue =
    mode === "image" ? "image" : mode === "theory" ? "theory" : null;
  const modeLabel = modeValue === "image" ? "Image-based" : "Theory-based";
  const hasFeatures = parsedFeatures.length > 0;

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
          <ScreenHeader
            onBack={() => backToSubjectHub(router, "geography")}
            title="Geography Solution"
            subtitle={
              modeValue
                ? `${modeLabel} · Target: ${marks ?? "?"} marks${
                    imageCount && Number(imageCount) > 0
                      ? ` · ${imageCount} source image${
                          Number(imageCount) > 1 ? "s" : ""
                        }`
                      : ""
                  }`
                : "Expert breakdown based on your input."
            }
            icon="map-marker-radius"
          />

          {params.image && (
            <SectionCard label="Source Image" icon="image-outline">
              <View style={styles.imageBox}>
                <Image
                  source={{ uri: params.image }}
                  style={styles.sourceImg}
                  resizeMode="contain"
                />
              </View>
            </SectionCard>
          )}

          <SectionCard label="The Question" icon="help-circle-outline">
            <Text style={styles.qText}>
              {question?.trim() ? question : "Geographical Analysis"}
            </Text>
          </SectionCard>

          <View style={{ height: 16 }} />

          {hasFeatures && (
            <>
              <View style={styles.block}>
                <GeoFeatures data={parsedFeatures} />
              </View>

              <View style={{ height: 12 }} />

              <View style={styles.block}>
                {queryType === "graph" ? (
                  <GeoGraph data={parsedFeatures} />
                ) : (
                  <GeoMap data={parsedFeatures} />
                )}
              </View>

              <View style={{ height: 16 }} />
            </>
          )}

          {modeValue === "theory" || modeValue === "image" ? (
            <View style={styles.answerWrap}>
              {answer ? (
                <HistoryAnswerCard
                  marks={marks}
                  mode={modeValue}
                  answer={answer}
                />
              ) : (
                <Text style={styles.emptyAnswer}>No answer found.</Text>
              )}
            </View>
          ) : (
            <GeoAnswerCard
              queryType={queryType || "text"}
              answer={answer}
            />
          )}

          <SubjectResultActions
            subject="geography"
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
      paddingHorizontal: 22,
      paddingBottom: 36,
      paddingTop: 8,
    },
    qText: {
      color: colors.textPrimary,
      fontSize: 16,
      lineHeight: 26,
      fontWeight: "500",
    },
    block: {
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: colors.surface,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 10,
        },
        android: { elevation: 3 },
      }),
    },
    answerWrap: {
      borderRadius: 20,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.14,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
    imageBox: {
      width: "100%",
      height: 200,
      borderRadius: 14,
      overflow: "hidden",
      backgroundColor: colors.surfaceAlt,
      marginTop: 4,
    },
    sourceImg: {
      width: "100%",
      height: "100%",
    },
    emptyAnswer: {
      color: colors.textPrimary,
      padding: 16,
    },
  });
