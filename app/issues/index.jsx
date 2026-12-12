import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import {
  ISSUE_CATEGORIES,
  ISSUE_STATUS_FILTERS,
  formatIssueStatus,
} from "../../lib/issueReports";
import { useMyIssues } from "../../src/hooks/useIssues";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

const PAGE_LIMIT = 20;

function formatCreatedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function MyIssuesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, isRefetching, refetch } =
    useMyIssues({ page, limit: PAGE_LIMIT, status: filter });

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const issues = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  const handleSelectFilter = (nextFilter) => {
    setFilter(nextFilter);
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
            title="My issues"
            subtitle="Report a problem and keep track of its status."
            icon="lifebuoy"
          />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/issues/create")}
            style={styles.createButton}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Report an issue</Text>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {ISSUE_STATUS_FILTERS.map((option) => {
              const selected = filter === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  activeOpacity={0.8}
                  onPress={() => handleSelectFilter(option.value)}
                  style={[styles.filterChip, selected && styles.filterChipSelected]}
                >
                  <Text
                    style={[styles.filterText, selected && styles.filterTextSelected]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading your issues...</Text>
            </View>
          ) : isError ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={36}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Issues unavailable</Text>
              <Text style={styles.stateText}>
                {getApiErrorMessage(error, "Issue reports could not be loaded.")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : issues.length === 0 ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="text-box-check-outline"
                size={38}
                color={colors.textMuted}
              />
              <Text style={styles.stateTitle}>
                {filter === "all"
                  ? "No issues reported"
                  : `No ${formatIssueStatus(filter).toLowerCase()} issues`}
              </Text>
              <Text style={styles.stateText}>
                {filter === "all"
                  ? "Your submitted issue reports will appear here."
                  : `You have no ${formatIssueStatus(filter).toLowerCase()} issue reports.`}
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.countText}>
                {total} {total === 1 ? "issue" : "issues"}
              </Text>
              <View style={styles.issueList}>
                {issues.map((issue) => {
                  const category =
                    ISSUE_CATEGORIES.find((item) => item.value === issue.category)?.label ||
                    issue.category;
                  const isUrgent = issue.priority === "high" || issue.priority === "urgent";
                  const isResolved =
                    issue.status === "resolved" || issue.status === "closed";

                  return (
                    <TouchableOpacity
                      key={issue.issueId}
                      activeOpacity={0.85}
                      onPress={() => router.push(`/issues/${issue.issueId}`)}
                      style={styles.issueCard}
                    >
                      <View style={styles.cardHeader}>
                        <View style={styles.categoryBadge}>
                          <Text style={styles.categoryText}>{category}</Text>
                        </View>
                        <View style={styles.badgeGroup}>
                          <View style={[styles.priorityBadge, isUrgent && styles.urgentBadge]}>
                            <Text
                              style={[
                                styles.priorityText,
                                isUrgent && styles.urgentText,
                              ]}
                            >
                              {issue.priority}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.statusBadge,
                              isResolved && styles.resolvedStatusBadge,
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusText,
                                isResolved && styles.resolvedStatusText,
                              ]}
                            >
                              {formatIssueStatus(issue.status)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.issueTitle}>{issue.title}</Text>
                      <Text style={styles.issueDescription} numberOfLines={2}>
                        {issue.description}
                      </Text>
                      <View style={styles.cardFooter}>
                        <Text style={styles.dateText}>
                          {formatCreatedAt(issue.createdAt)}
                        </Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={20}
                          color={colors.textMuted}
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
    createButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 8,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    createButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
    },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingTop: 18,
      paddingBottom: 14,
    },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    filterChipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    filterText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    filterTextSelected: {
      color: colors.accent,
    },
    countText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      marginBottom: 10,
    },
    issueList: {
      gap: 12,
    },
    issueCard: {
      padding: 16,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    badgeGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    categoryBadge: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
    },
    categoryText: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: "800",
    },
    priorityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
    },
    urgentBadge: {
      backgroundColor: colors.dangerSoft,
    },
    priorityText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "800",
      textTransform: "capitalize",
    },
    urgentText: {
      color: colors.danger,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.surfaceAlt,
    },
    resolvedStatusBadge: {
      backgroundColor: colors.accentSoft,
    },
    statusText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: "800",
    },
    resolvedStatusText: {
      color: colors.accent,
    },
    issueTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "800",
      marginTop: 13,
    },
    issueDescription: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 5,
    },
    cardFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 11,
      marginTop: 11,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
    },
    dateText: {
      color: colors.textMuted,
      fontSize: 10,
    },
    stateCard: {
      alignItems: "center",
      padding: 24,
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
    retryButton: {
      marginTop: 15,
      paddingHorizontal: 17,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
    },
    retryButtonText: {
      color: colors.accent,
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
