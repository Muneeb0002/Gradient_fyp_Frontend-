import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppDecor from "../../components/shared/AppDecor";
import ScreenHeader from "../../components/shared/ScreenHeader";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { usePublishedQuizzes } from "../../src/hooks/useQuizzes";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const PAGE_LIMIT = 20;

export default function QuizzesScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== nextSearch) setPage(1);
        return nextSearch;
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error, isRefetching, refetch } =
    usePublishedQuizzes({
      page,
      limit: PAGE_LIMIT,
      subject: selectedSubject,
      search: debouncedSearch,
    });

  const baseQuizzesQuery = usePublishedQuizzes(
    {
      page: 1,
      limit: PAGE_LIMIT,
      subject: "",
      search: "",
    },
    { staleTime: 60 * 1000 }
  );

  const quizzes = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
  const hasActiveFilters = Boolean(debouncedSearch || selectedSubject);

  const availableSubjects = useMemo(() => {
    const merged = new Set();
    const sources = [
      ...(baseQuizzesQuery.data?.data ?? []),
      ...(data?.data ?? []),
    ];
    sources.forEach((quiz) => {
      const subject = typeof quiz?.subject === "string" ? quiz.subject.trim() : "";
      if (subject) merged.add(subject);
    });
    return Array.from(merged).sort((a, b) => a.localeCompare(b));
  }, [baseQuizzesQuery.data?.data, data?.data]);

  const handleSelectSubject = (subject) => {
    setSelectedSubject((prev) => (prev === subject ? "" : subject));
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedSubject("");
    setPage(1);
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
          keyboardShouldPersistTaps="handled"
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
            title="Quizzes"
            subtitle="Choose a quiz and test what you know."
            icon="clipboard-list-outline"
          />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/quizzes/attempts")}
            style={styles.attemptsButton}
          >
            <MaterialCommunityIcons
              name="history"
              size={19}
              color={colors.accent}
            />
            <Text style={styles.attemptsButtonText}>My attempts</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={21}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          <View style={styles.searchBox}>
            <MaterialCommunityIcons
              name="magnify"
              size={19}
              color={colors.textMuted}
            />
            <TextInput
              value={searchInput}
              onChangeText={setSearchInput}
              placeholder="Search quizzes by title or topic"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {searchInput ? (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setPage(1);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons
                  name="close-circle"
                  size={18}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {availableSubjects.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subjectRow}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedSubject("");
                  setPage(1);
                }}
                style={[
                  styles.subjectChip,
                  !selectedSubject && styles.subjectChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.subjectChipText,
                    !selectedSubject && styles.subjectChipTextSelected,
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
              {availableSubjects.map((subject) => {
                const selected = selectedSubject === subject;
                return (
                  <TouchableOpacity
                    key={subject}
                    activeOpacity={0.8}
                    onPress={() => handleSelectSubject(subject)}
                    style={[
                      styles.subjectChip,
                      selected && styles.subjectChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.subjectChipText,
                        selected && styles.subjectChipTextSelected,
                      ]}
                    >
                      {subject}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading quizzes...</Text>
            </View>
          ) : isError ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={36}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Quizzes unavailable</Text>
              <Text style={styles.stateText}>
                {getApiErrorMessage(error, "Could not load published quizzes.")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.stateButton}
              >
                <Text style={styles.stateButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : quizzes.length === 0 ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={38}
                color={colors.textMuted}
              />
              <Text style={styles.stateTitle}>
                {hasActiveFilters ? "No matching quizzes" : "No quizzes available"}
              </Text>
              <Text style={styles.stateText}>
                {hasActiveFilters
                  ? "Try clearing your search or subject filter."
                  : "Published quizzes will appear here once they are available."}
              </Text>
              {hasActiveFilters ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={clearFilters}
                  style={styles.stateButton}
                >
                  <Text style={styles.stateButtonText}>Clear filters</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Available quizzes</Text>
                <Text style={styles.totalText}>
                  {total} {total === 1 ? "quiz" : "quizzes"}
                </Text>
              </View>

              <View style={styles.quizList}>
                {quizzes.map((quiz) => {
                  const subtitle = quiz.topic || quiz.description;
                  const questionCount = quiz.questions.length;
                  return (
                    <TouchableOpacity
                      key={quiz._id}
                      activeOpacity={0.85}
                      onPress={() => router.push(`/quizzes/${quiz._id}`)}
                      style={styles.quizCard}
                    >
                      <View style={styles.cardTop}>
                        {quiz.subject ? (
                          <View style={styles.subjectBadge}>
                            <Text style={styles.subjectText}>{quiz.subject}</Text>
                          </View>
                        ) : (
                          <View />
                        )}
                        <MaterialCommunityIcons
                          name="arrow-top-right"
                          size={20}
                          color={colors.textMuted}
                        />
                      </View>
                      <Text style={styles.quizTitle}>{quiz.title}</Text>
                      {subtitle ? (
                        <Text style={styles.quizTopic} numberOfLines={2}>
                          {subtitle}
                        </Text>
                      ) : null}
                      <View style={styles.cardFooter}>
                        <View style={styles.stat}>
                          <MaterialCommunityIcons
                            name="format-list-numbered"
                            size={17}
                            color={colors.textMuted}
                          />
                          <Text style={styles.statText}>
                            {questionCount}{" "}
                            {questionCount === 1 ? "question" : "questions"}
                          </Text>
                        </View>
                        <View style={styles.stat}>
                          <MaterialCommunityIcons
                            name="star-outline"
                            size={17}
                            color={colors.textMuted}
                          />
                          <Text style={styles.statText}>
                            {quiz.totalMarks}{" "}
                            {quiz.totalMarks === 1 ? "mark" : "marks"}
                          </Text>
                        </View>
                        {quiz.durationMinutes > 0 ? (
                          <View style={styles.stat}>
                            <MaterialCommunityIcons
                              name="clock-outline"
                              size={17}
                              color={colors.textMuted}
                            />
                            <Text style={styles.statText}>
                              {quiz.durationMinutes} min
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.viewQuiz}>
                        <Text style={styles.viewQuizText}>View quiz</Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={20}
                          color={colors.accent}
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {totalPages > 1 ? (
                <View style={styles.paginationRow}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={page <= 1}
                    onPress={() => setPage((prev) => Math.max(1, prev - 1))}
                    style={[
                      styles.pageButton,
                      page <= 1 && styles.pageButtonDisabled,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="chevron-left"
                      size={18}
                      color={page <= 1 ? colors.textMuted : colors.textPrimary}
                    />
                    <Text
                      style={[
                        styles.pageButtonText,
                        page <= 1 && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Previous
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.pageInfo}>
                    Page {page} of {totalPages}
                  </Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={page >= totalPages}
                    onPress={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    style={[
                      styles.pageButton,
                      page >= totalPages && styles.pageButtonDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pageButtonText,
                        page >= totalPages && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Next
                    </Text>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={18}
                      color={
                        page >= totalPages ? colors.textMuted : colors.textPrimary
                      }
                    />
                  </TouchableOpacity>
                </View>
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
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 48,
    },
    attemptsButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 14,
      marginBottom: 14,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    attemptsButtonText: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    searchBox: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingHorizontal: 13,
      marginBottom: 14,
      borderRadius: 13,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
    },
    searchInput: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 13,
      paddingVertical: 8,
    },
    subjectRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingBottom: 16,
    },
    subjectChip: {
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    subjectChipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    subjectChipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    subjectChipTextSelected: {
      color: colors.accent,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
    },
    totalText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
    },
    quizList: {
      gap: 14,
    },
    quizCard: {
      padding: 17,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    subjectBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
    },
    subjectText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: "800",
    },
    quizTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "800",
      marginTop: 14,
    },
    quizTopic: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      marginTop: 4,
    },
    cardFooter: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 16,
      marginTop: 17,
    },
    stat: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    statText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
    },
    viewQuiz: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    viewQuizText: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "800",
    },
    stateCard: {
      alignItems: "center",
      padding: 24,
      marginTop: 6,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      textAlign: "center",
      marginTop: 11,
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
      marginTop: 8,
    },
    stateButton: {
      marginTop: 16,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    stateButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },
    paginationRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 18,
      gap: 10,
    },
    pageButton: {
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    pageButtonDisabled: {
      opacity: 0.5,
    },
    pageButtonText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    pageButtonTextDisabled: {
      color: colors.textMuted,
    },
    pageInfo: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
  });
