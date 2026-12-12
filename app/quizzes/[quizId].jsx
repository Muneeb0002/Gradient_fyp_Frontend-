import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { useQuizDetails } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

export default function QuizDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const quizId = Array.isArray(params.quizId) ? params.quizId[0] : params.quizId;
  const {
    data: quiz,
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useQuizDetails(quizId);

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const subtitle = quiz
    ? [quiz.subject, quiz.topic].filter(Boolean).join(" · ") || "Quiz details"
    : "Quiz details";

  const hasQuestions = Boolean(quiz && quiz.questions.length > 0);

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
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={colors.accent}
            />
          }
        >
          <ScreenHeader
            onBack={() => router.back()}
            title={quiz?.title || "Quiz details"}
            subtitle={subtitle}
            icon="clipboard-text-outline"
          />

          {isLoading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.emptyText}>Loading quiz details...</Text>
            </View>
          ) : isError ? (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={38}
                color={colors.danger}
              />
              <Text style={styles.emptyTitle}>Could not load quiz</Text>
              <Text style={styles.emptyText}>
                {getApiErrorMessage(error, "Quiz details could not be loaded.")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.retryPrimaryButton}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace("/quizzes")}
                style={styles.secondaryLink}
              >
                <Text style={styles.secondaryLinkText}>Back to quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : !quiz ? (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="file-question-outline"
                size={36}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>Quiz not found</Text>
              <Text style={styles.emptyText}>
                Go back to the quiz list and choose a quiz.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace("/quizzes")}
                style={styles.retryPrimaryButton}
              >
                <Text style={styles.primaryButtonText}>Back to quizzes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.summaryCard}>
                <View style={styles.summaryItem}>
                  <MaterialCommunityIcons
                    name="format-list-numbered"
                    size={21}
                    color={colors.accent}
                  />
                  <Text style={styles.summaryValue}>{quiz.questions.length}</Text>
                  <Text style={styles.summaryLabel}>Questions</Text>
                </View>
                <View style={styles.summaryItem}>
                  <MaterialCommunityIcons
                    name="star-outline"
                    size={21}
                    color={colors.accent}
                  />
                  <Text style={styles.summaryValue}>{quiz.totalMarks}</Text>
                  <Text style={styles.summaryLabel}>Total marks</Text>
                </View>
                {quiz.durationMinutes > 0 ? (
                  <View style={styles.summaryItem}>
                    <MaterialCommunityIcons
                      name="clock-outline"
                      size={21}
                      color={colors.accent}
                    />
                    <Text style={styles.summaryValue}>
                      {quiz.durationMinutes}m
                    </Text>
                    <Text style={styles.summaryLabel}>Duration</Text>
                  </View>
                ) : null}
                {quiz.passingPercentage > 0 ? (
                  <View style={styles.summaryItem}>
                    <MaterialCommunityIcons
                      name="check-decagram-outline"
                      size={21}
                      color={colors.accent}
                    />
                    <Text style={styles.summaryValue}>
                      {quiz.passingPercentage}%
                    </Text>
                    <Text style={styles.summaryLabel}>Passing</Text>
                  </View>
                ) : null}
              </View>

              {quiz.description || quiz.instructions ? (
                <View style={styles.detailsCard}>
                  {quiz.description ? (
                    <View>
                      <Text style={styles.detailsLabel}>Description</Text>
                      <Text style={styles.detailsText}>{quiz.description}</Text>
                    </View>
                  ) : null}
                  {quiz.description && quiz.instructions ? (
                    <View style={styles.detailsDivider} />
                  ) : null}
                  {quiz.instructions ? (
                    <View>
                      <Text style={styles.detailsLabel}>Instructions</Text>
                      <Text style={styles.detailsText}>{quiz.instructions}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.infoNotice}>
                <MaterialCommunityIcons
                  name="shield-check-outline"
                  size={19}
                  color={colors.accent}
                />
                <Text style={styles.infoNoticeText}>
                  Correct answers are not shown while you are taking the quiz.
                </Text>
              </View>

              <Text style={styles.sectionTitle}>Questions in this quiz</Text>
              <View style={styles.questionList}>
                {quiz.questions.map((question, index) => (
                  <View key={question._id} style={styles.questionCard}>
                    <Text style={styles.questionNumber}>
                      QUESTION {index + 1}
                    </Text>
                    <Text style={styles.questionPrompt}>{question.prompt}</Text>
                    <View style={styles.optionsList}>
                      {question.options.map((option) => (
                        <View key={option.key} style={styles.optionRow}>
                          <Text style={styles.optionKey}>{option.key}</Text>
                          <Text style={styles.optionText}>{option.text}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={styles.marksText}>
                      {question.marks} {question.marks === 1 ? "mark" : "marks"}
                    </Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={!hasQuestions}
                onPress={() => router.push(`/quizzes/attempt/${quiz._id}`)}
                style={[
                  styles.primaryButton,
                  !hasQuestions && styles.primaryButtonDisabled,
                ]}
              >
                <Text style={styles.primaryButtonText}>Start quiz</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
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
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    summaryCard: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-around",
      rowGap: 14,
      paddingVertical: 16,
      paddingHorizontal: 10,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    summaryItem: {
      alignItems: "center",
      minWidth: 74,
    },
    summaryValue: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "900",
      marginTop: 5,
    },
    summaryLabel: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 2,
    },
    detailsCard: {
      padding: 15,
      marginTop: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    detailsLabel: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "800",
    },
    detailsText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 5,
    },
    detailsDivider: {
      height: 1,
      backgroundColor: colors.cardBorder,
      marginVertical: 12,
    },
    infoNotice: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      padding: 13,
      marginTop: 14,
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
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 24,
      marginBottom: 12,
    },
    questionList: {
      gap: 12,
    },
    questionCard: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    questionNumber: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8,
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
      lineHeight: 22,
      marginTop: 8,
    },
    optionsList: {
      gap: 8,
      marginTop: 13,
    },
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
    },
    optionKey: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "900",
    },
    optionText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 13,
    },
    marksText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      textAlign: "right",
      marginTop: 11,
    },
    primaryButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 22,
      paddingHorizontal: 18,
      borderRadius: 15,
      backgroundColor: colors.accent,
    },
    primaryButtonDisabled: {
      opacity: 0.55,
    },
    retryPrimaryButton: {
      minHeight: 46,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 20,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "800",
    },
    secondaryLink: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
      paddingHorizontal: 14,
    },
    secondaryLinkText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    emptyCard: {
      alignItems: "center",
      padding: 24,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 12,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 8,
    },
  });
