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
import { ISSUE_CATEGORIES, formatIssueStatus } from "../../lib/issueReports";
import { useIssueDetail } from "../../src/hooks/useIssues";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function formatCreatedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function IssueDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const issueId = Array.isArray(params.issueId) ? params.issueId[0] : params.issueId;
  const {
    data: issue,
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useIssueDetail(issueId);

  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const category =
    ISSUE_CATEGORIES.find((item) => item.value === issue?.category)?.label ||
    issue?.category ||
    "";
  const isUrgent = issue?.priority === "high" || issue?.priority === "urgent";
  const isResolved = issue?.status === "resolved" || issue?.status === "closed";

  const errorMessage = !issueId
    ? "This issue is missing its ID."
    : isError
      ? getApiErrorMessage(error, "The issue details could not be loaded.")
      : "This issue could not be found.";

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
                if (issueId) void refetch();
              }}
              tintColor={colors.accent}
            />
          }
        >
          <ScreenHeader
            onBack={() => router.back()}
            title="Issue details"
            subtitle={issue?.title || "Your report"}
            icon="file-document-outline"
          />

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.stateText}>Loading issue details...</Text>
            </View>
          ) : !issueId || isError || !issue ? (
            <View style={styles.stateCard}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={38}
                color={colors.danger}
              />
              <Text style={styles.stateTitle}>Issue unavailable</Text>
              <Text style={styles.stateText}>{errorMessage}</Text>
              {issueId ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    void refetch();
                  }}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <>
              <View style={styles.detailsCard}>
                <View style={styles.badgeRow}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{category}</Text>
                  </View>
                  <View style={styles.badgeGroup}>
                    <View style={[styles.priorityBadge, isUrgent && styles.urgentBadge]}>
                      <Text style={[styles.priorityText, isUrgent && styles.urgentText]}>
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
                <Text style={styles.createdAt}>Created {formatCreatedAt(issue.createdAt)}</Text>

                <View style={styles.divider} />
                <Text style={styles.sectionLabel}>Description</Text>
                <Text style={styles.description}>{issue.description}</Text>
              </View>

              <View style={styles.resolutionCard}>
                <View style={styles.resolutionHeader}>
                  <MaterialCommunityIcons
                    name={issue.resolutionNote ? "check-decagram-outline" : "clock-outline"}
                    size={21}
                    color={colors.accent}
                  />
                  <Text style={styles.resolutionTitle}>
                    {issue.resolutionNote ? "Resolution" : "Resolution note"}
                  </Text>
                </View>
                <Text style={styles.resolutionText}>
                  {issue.resolutionNote ||
                    "No resolution note yet. An admin will add an update once this issue is reviewed."}
                </Text>
                {issue.resolvedAt ? (
                  <Text style={styles.resolvedAtText}>
                    Resolved {formatCreatedAt(issue.resolvedAt)}
                  </Text>
                ) : null}
              </View>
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
    detailsCard: {
      padding: 17,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    badgeRow: {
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
      fontSize: 20,
      lineHeight: 27,
      fontWeight: "900",
      marginTop: 16,
    },
    createdAt: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 6,
    },
    divider: {
      height: 1,
      backgroundColor: colors.cardBorder,
      marginVertical: 16,
    },
    sectionLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "800",
    },
    description: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 8,
    },
    resolutionCard: {
      padding: 16,
      marginTop: 14,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    resolutionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    resolutionTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "800",
    },
    resolutionText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 9,
    },
    resolvedAtText: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 8,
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
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 16,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    retryButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },
  });
