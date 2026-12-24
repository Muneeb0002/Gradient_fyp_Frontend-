import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Platform,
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
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.emptyTitle}>Loading quiz</Text>
              <Text style={styles.emptyText}>Preparing quiz details...</Text>
            </View>
          ) : isError ? (
            <View style={styles.emptyCard}>
              <View style={[styles.stateIconBox, styles.errorIconBox]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={30}
                  color={colors.danger}
                />
              </View>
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
              <View style={styles.stateIconBox}>
                <MaterialCommunityIcons
                  name="file-question-outline"
                  size={30}
                  color={colors.textMuted}
                />
              </View>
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
              {/* Overview & Stats Card */}
              <View style={styles.overviewCard}>
                <View style={styles.topAccentBar} />
                <View style={styles.overviewBody}>
                  {quiz.subject || quiz.topic ? (
                    <View style={styles.tagsRow}>
                      {quiz.subject ? (
                        <View style={styles.subjectTag}>
                          <MaterialCommunityIcons
                            name="book-outline"
                            size={13}
                            color={colors.accent}
                          />
                          <Text style={styles.subjectTagText}>{quiz.subject}</Text>
                        </View>
                      ) : null}
                      {quiz.topic ? (
                        <View style={styles.topicTag}>
                          <MaterialCommunityIcons
                            name="tag-outline"
                            size={13}
                            color={colors.textSecondary}
                          />
                          <Text style={styles.topicTagText} numberOfLines={1}>
                            {quiz.topic}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  <View style={styles.statsGrid}>
                    <View style={styles.statTile}>
                      <View style={styles.statIconWrap}>
                        <MaterialCommunityIcons
                          name="format-list-numbered"
                          size={19}
                          color={colors.accent}
                        />
                      </View>
                      <Text style={styles.statValue}>{quiz.questions.length}</Text>
                      <Text style={styles.statLabel}>Questions</Text>
                    </View>
                    <View style={styles.statTile}>
                      <View style={styles.statIconWrap}>
                        <MaterialCommunityIcons
                          name="star-outline"
                          size={19}
                          color={colors.accent}
                        />
                      </View>
                      <Text style={styles.statValue}>{quiz.totalMarks}</Text>
                      <Text style={styles.statLabel}>Total marks</Text>
                    </View>
                    {quiz.durationMinutes > 0 ? (
                      <View style={styles.statTile}>
                        <View style={styles.statIconWrap}>
                          <MaterialCommunityIcons
                            name="clock-outline"
                            size={19}
                            color={colors.accent}
                          />
                        </View>
                        <Text style={styles.statValue}>
                          {quiz.durationMinutes}m
                        </Text>
                        <Text style={styles.statLabel}>Duration</Text>
                      </View>
                    ) : null}
                    {quiz.passingPercentage > 0 ? (
                      <View style={styles.statTile}>
                        <View style={styles.statIconWrap}>
                          <MaterialCommunityIcons
                            name="check-decagram-outline"
                            size={19}
                            color={colors.accent}
                          />
                        </View>
                        <Text style={styles.statValue}>
                          {quiz.passingPercentage}%
                        </Text>
                        <Text style={styles.statLabel}>Passing</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>

              {/* Description & Instructions */}
              {quiz.description || quiz.instructions ? (
                <View style={styles.detailsCard}>
                  {quiz.description ? (
                    <View>
                      <View style={styles.detailsHeader}>
                        <MaterialCommunityIcons
                          name="text-box-outline"
                          size={17}
                          color={colors.accent}
                        />
                        <Text style={styles.detailsLabel}>Description</Text>
                      </View>
                      <Text style={styles.detailsText}>{quiz.description}</Text>
                    </View>
                  ) : null}
                  {quiz.description && quiz.instructions ? (
                    <View style={styles.detailsDivider} />
                  ) : null}
                  {quiz.instructions ? (
                    <View>
                      <View style={styles.detailsHeader}>
                        <MaterialCommunityIcons
                          name="clipboard-check-outline"
                          size={17}
                          color={colors.accent}
                        />
                        <Text style={styles.detailsLabel}>Instructions</Text>
                      </View>
                      <Text style={styles.detailsText}>{quiz.instructions}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* Fair-play Notice */}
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

              {/* Questions Preview */}
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleWrap}>
                  <MaterialCommunityIcons
                    name="format-list-bulleted"
                    size={19}
                    color={colors.accent}
                  />
                  <Text style={styles.sectionTitle}>Questions Preview</Text>
                </View>
                <View style={styles.totalBadge}>
                  <Text style={styles.totalBadgeText}>
                    {quiz.questions.length} total
                  </Text>
                </View>
              </View>

              <View style={styles.questionList}>
                {quiz.questions.map((question, index) => (
                  <View key={question._id} style={styles.questionCard}>
                    <View style={styles.questionMetaRow}>
                      <View style={styles.questionBadge}>
                        <Text style={styles.questionNumber}>
                          QUESTION {index + 1}
                        </Text>
                      </View>
                      <View style={styles.marksPill}>
                        <Text style={styles.marksText}>
                          {question.marks}{" "}
                          {question.marks === 1 ? "mark" : "marks"}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.questionPrompt}>{question.prompt}</Text>

                    <View style={styles.optionsList}>
                      {question.options.map((option) => (
                        <View key={option.key} style={styles.optionRow}>
                          <View style={styles.optionKeyBox}>
                            <Text style={styles.optionKey}>{option.key}</Text>
                          </View>
                          <Text style={styles.optionText}>{option.text}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>

              {/* Primary Start CTA */}
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={!hasQuestions}
                onPress={() => router.push(`/quizzes/attempt/${quiz._id}`)}
                style={[
                  styles.primaryButton,
                  !hasQuestions && styles.primaryButtonDisabled,
                ]}
              >
                <MaterialCommunityIcons
                  name="play-circle-outline"
                  size={21}
                  color={colors.buttonText}
                />
                <Text style={styles.primaryButtonText}>Start Quiz</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={19}
                  color={colors.buttonText}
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
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 48,
    },
    overviewCard: {
      marginTop: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: "hidden",
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
        },
        android: { elevation: 3 },
      }),
    },
    topAccentBar: {
      height: 3,
      width: "100%",
      backgroundColor: colors.accent,
    },
    overviewBody: {
      padding: 15,
    },
    tagsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 14,
    },
    subjectTag: {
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
    subjectTagText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "800",
    },
    topicTag: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      maxWidth: "100%",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    topicTagText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      flexShrink: 1,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    statTile: {
      flexGrow: 1,
      flexBasis: "45%",
      alignItems: "center",
      paddingVertical: 13,
      paddingHorizontal: 10,
      borderRadius: 15,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    statIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginBottom: 7,
    },
    statValue: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "900",
    },
    statLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      marginTop: 2,
    },
    detailsCard: {
      padding: 16,
      marginTop: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    detailsHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    detailsLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    detailsText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      marginTop: 7,
    },
    detailsDivider: {
      height: 1,
      backgroundColor: colors.rowDivider,
      marginVertical: 13,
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
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 24,
      marginBottom: 12,
    },
    sectionTitleWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 16.5,
      fontWeight: "800",
    },
    totalBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    totalBadgeText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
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
    questionMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    questionBadge: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    questionNumber: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.7,
    },
    marksPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    marksText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    questionPrompt: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
      lineHeight: 22,
      marginTop: 11,
    },
    optionsList: {
      gap: 8,
      marginTop: 13,
    },
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    optionKeyBox: {
      width: 28,
      height: 28,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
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
      lineHeight: 18,
    },
    primaryButton: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 9,
      marginTop: 22,
      paddingHorizontal: 18,
      borderRadius: 16,
      backgroundColor: colors.accent,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
        },
        android: { elevation: 4 },
      }),
    },
    primaryButtonDisabled: {
      opacity: 0.55,
    },
    retryPrimaryButton: {
      minHeight: 46,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 18,
      paddingHorizontal: 22,
      borderRadius: 13,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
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
      padding: 26,
      marginTop: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateIconBox: {
      width: 58,
      height: 58,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    errorIconBox: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginTop: 14,
    },
    emptyText: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 19,
      marginTop: 7,
    },
  });
