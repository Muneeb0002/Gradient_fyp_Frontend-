import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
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
import { getApiErrorMessage } from "../../lib/apiErrors";
import { usePastPapers } from "../../src/hooks/usePastPapers";
import {
  PAST_PAPER_SESSION_PRESETS,
  PAST_PAPER_SUBJECT_PRESETS,
  downloadPastPaperFile,
  openPastPaperPreview,
} from "../../src/pastPapers.api.js";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import { toast } from "../../src/store/useToastStore";

const PAGE_LIMIT = 20;

function formatFileSize(bytes) {
  const num = Number(bytes ?? 0);
  if (!Number.isFinite(num) || num <= 0) return "";
  if (num < 1024) return `${num} B`;
  const kb = num / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function formatUploadDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getFileTypeMeta(paper, colors) {
  if (paper?.isPdf) {
    return {
      icon: "file-pdf-box",
      label: "PDF",
      actionLabel: "View PDF",
      iconColor: colors.danger,
      bg: colors.dangerSoft,
      border: colors.dangerBorder,
    };
  }
  if (paper?.isImage) {
    return {
      icon: "file-image-outline",
      label: "IMG",
      actionLabel: "View Image",
      iconColor: colors.accent,
      bg: colors.accentSoft,
      border: colors.accentBorder,
    };
  }
  return {
    icon: "file-document-outline",
    label: "FILE",
    actionLabel: "Open File",
    iconColor: colors.textSecondary,
    bg: colors.surfaceAlt,
    border: colors.cardBorder,
  };
}

export default function ResourcesScreen() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);

  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const [session, setSession] = useState("");
  const [page, setPage] = useState(1);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftSubject, setDraftSubject] = useState("");
  const [draftYear, setDraftYear] = useState("");
  const [draftSession, setDraftSession] = useState("");

  const [openingPaperId, setOpeningPaperId] = useState(null);
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const { data, isLoading, isError, error, isRefetching, isFetching, refetch } =
    usePastPapers({
      subject,
      year,
      session,
      page,
      limit: PAGE_LIMIT,
    });

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  // Clean up web object URL if the screen unmounts while an image preview is open.
  useEffect(() => {
    return () => {
      if (
        Platform.OS === "web" &&
        imagePreview?.isBlobUrl &&
        imagePreview?.uri &&
        typeof URL !== "undefined" &&
        typeof URL.revokeObjectURL === "function"
      ) {
        URL.revokeObjectURL(imagePreview.uri);
      }
    };
  }, [imagePreview]);

  const papers = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const hasExtraFilters = Boolean(year || session);
  const hasAnyFilter = Boolean(subject || year || session);

  const activeFilterSummary = [subject, year, session]
    .filter(Boolean)
    .join(" · ");

  const handleToggleFilters = () => {
    setFiltersOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraftSubject(subject);
        setDraftYear(year);
        setDraftSession(session);
      }
      return next;
    });
  };

  const handleQuickSubject = (value) => {
    const nextSubject =
      subject.trim().toLowerCase() === value.trim().toLowerCase() ? "" : value;
    setSubject(nextSubject);
    setDraftSubject(nextSubject);
    setPage(1);
  };

  const handleApplyFilters = () => {
    const cleanSubject = draftSubject.trim();
    const cleanYear = draftYear.trim();
    const cleanSession = draftSession.trim();
    const currentYear = new Date().getFullYear();

    if (cleanYear) {
      const parsed = Number.parseInt(cleanYear, 10);
      if (
        !/^\d{4}$/.test(cleanYear) ||
        !Number.isInteger(parsed) ||
        parsed < 1900 ||
        parsed > currentYear
      ) {
        toast.error(`Please enter a valid year between 1900 and ${currentYear}.`, {
          title: "Invalid year",
        });
        return;
      }
    }

    setSubject(cleanSubject);
    setYear(cleanYear);
    setSession(cleanSession);
    setPage(1);
    setFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setSubject("");
    setYear("");
    setSession("");
    setDraftSubject("");
    setDraftYear("");
    setDraftSession("");
    setPage(1);
  };

  const handleCloseImagePreview = () => {
    setImagePreview((current) => {
      if (
        Platform.OS === "web" &&
        current?.isBlobUrl &&
        current?.uri &&
        typeof URL !== "undefined" &&
        typeof URL.revokeObjectURL === "function"
      ) {
        URL.revokeObjectURL(current.uri);
      }
      return null;
    });
  };

  const handleOpenPaper = async (paper) => {
    if (!paper?._id || openingPaperId) return;

    setOpeningPaperId(paper._id);
    setDownloadProgress(null);

    try {
      const downloaded = await downloadPastPaperFile(paper, {
        onProgress: ({ bytesWritten, totalBytes }) => {
          if (totalBytes > 0) {
            setDownloadProgress(
              Math.min(100, Math.max(0, Math.round((bytesWritten / totalBytes) * 100)))
            );
          }
        },
      });

      if (downloaded.isImage) {
        setImagePreview({
          paper,
          ...downloaded,
        });
      } else {
        await openPastPaperPreview(downloaded, paper);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load past paper."), {
        title: "Could not open paper",
      });
    } finally {
      setOpeningPaperId(null);
      setDownloadProgress(null);
    }
  };

  const handleOpenExternalPreview = async () => {
    if (!imagePreview) return;
    try {
      await openPastPaperPreview(imagePreview, imagePreview.paper);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not open file in external viewer."));
    }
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
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Library</Text>
              <Text style={styles.subtitle}>Past papers & exam files</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={handleToggleFilters}
              style={[
                styles.filterToggleBtn,
                (filtersOpen || hasExtraFilters) && styles.filterToggleBtnActive,
              ]}
            >
              <MaterialCommunityIcons
                name="tune-variant"
                size={16}
                color={
                  filtersOpen || hasExtraFilters
                    ? colors.buttonText
                    : colors.textPrimary
                }
              />
              <Text
                style={[
                  styles.filterToggleText,
                  (filtersOpen || hasExtraFilters) &&
                    styles.filterToggleTextActive,
                ]}
              >
                Filters
              </Text>
              {hasExtraFilters && !filtersOpen ? (
                <View style={styles.filterActiveDot} />
              ) : null}
            </TouchableOpacity>
          </View>

          {/* Quick Subject Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subjectRow}
          >
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => {
                setSubject("");
                setDraftSubject("");
                setPage(1);
              }}
              style={[
                styles.subjectPill,
                !subject && styles.subjectPillSelected,
              ]}
            >
              <Text
                style={[
                  styles.subjectPillText,
                  !subject && styles.subjectPillTextSelected,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {PAST_PAPER_SUBJECT_PRESETS.map((item) => {
              const selected =
                subject.trim().toLowerCase() === item.toLowerCase();
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.78}
                  onPress={() => handleQuickSubject(item)}
                  style={[
                    styles.subjectPill,
                    selected && styles.subjectPillSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.subjectPillText,
                      selected && styles.subjectPillTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Collapsible Filter Panel */}
          {filtersOpen ? (
            <View style={styles.filterPanel}>
              <Text style={styles.panelKicker}>Filter papers</Text>

              <Text style={styles.fieldLabel}>Subject</Text>
              <TextInput
                value={draftSubject}
                onChangeText={setDraftSubject}
                placeholder="e.g. Biology, Computer Science"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                returnKeyType="next"
              />

              <View style={styles.twoColRow}>
                <View style={styles.col}>
                  <Text style={[styles.fieldLabel, styles.fieldSpacing]}>
                    Year
                  </Text>
                  <TextInput
                    value={draftYear}
                    onChangeText={(text) =>
                      setDraftYear(text.replace(/[^0-9]/g, "").slice(0, 4))
                    }
                    placeholder="e.g. 2024"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    maxLength={4}
                    style={styles.input}
                  />
                </View>

                <View style={styles.col}>
                  <Text style={[styles.fieldLabel, styles.fieldSpacing]}>
                    Session
                  </Text>
                  <TextInput
                    value={draftSession}
                    onChangeText={setDraftSession}
                    placeholder="e.g. May June"
                    placeholderTextColor={colors.textMuted}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.sessionPresetRow}>
                {PAST_PAPER_SESSION_PRESETS.map((preset) => {
                  const selected =
                    draftSession.trim().toLowerCase() === preset.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={preset}
                      activeOpacity={0.78}
                      onPress={() =>
                        setDraftSession((prev) =>
                          prev.trim().toLowerCase() === preset.toLowerCase()
                            ? ""
                            : preset
                        )
                      }
                      style={[
                        styles.sessionChip,
                        selected && styles.sessionChipSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.sessionChipText,
                          selected && styles.sessionChipTextSelected,
                        ]}
                      >
                        {preset}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.panelActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleResetFilters}
                  style={styles.resetButton}
                >
                  <Text style={styles.resetButtonText}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleApplyFilters}
                  style={styles.applyButton}
                >
                  <Text style={styles.applyButtonText}>Apply filters</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}

          {/* Summary Strip */}
          {!isLoading && !isError ? (
            <View style={styles.summaryStrip}>
              <View style={styles.summaryLeft}>
                <Text style={styles.countText}>
                  {total} {total === 1 ? "paper" : "papers"}
                </Text>
                {activeFilterSummary ? (
                  <Text style={styles.activeFilterText} numberOfLines={1}>
                    · {activeFilterSummary}
                  </Text>
                ) : null}
                {isFetching && !isRefetching ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.accent}
                    style={{ marginLeft: 6 }}
                  />
                ) : null}
              </View>
              {hasAnyFilter ? (
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={handleResetFilters}
                  hitSlop={8}
                >
                  <Text style={styles.clearLink}>Clear</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* States & Past Papers List */}
          {isLoading ? (
            <View style={styles.stateCard}>
              <View style={styles.stateIconBox}>
                <ActivityIndicator size="small" color={colors.accent} />
              </View>
              <Text style={styles.stateTitle}>Loading past papers</Text>
              <Text style={styles.stateText}>
                Fetching uploaded exam papers from the library...
              </Text>
            </View>
          ) : isError ? (
            <View style={styles.stateCard}>
              <View style={[styles.stateIconBox, styles.stateIconDanger]}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={28}
                  color={colors.danger}
                />
              </View>
              <Text style={styles.stateTitle}>Could not load papers</Text>
              <Text style={styles.stateText}>
                {getApiErrorMessage(
                  error,
                  "Past papers could not be loaded right now."
                )}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  void refetch();
                }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : papers.length === 0 ? (
            <View style={styles.stateCard}>
              <View style={[styles.stateIconBox, styles.stateIconAccent]}>
                <MaterialCommunityIcons
                  name="book-open-outline"
                  size={28}
                  color={colors.accent}
                />
              </View>
              <Text style={styles.stateTitle}>
                {hasAnyFilter ? "No matching papers" : "No past papers yet"}
              </Text>
              <Text style={styles.stateText}>
                {hasAnyFilter
                  ? "Try clearing or adjusting your subject, year, or session filters."
                  : "Uploaded past papers will appear here as soon as they are published."}
              </Text>
              {hasAnyFilter ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleResetFilters}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>Clear filters</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <>
              <View style={styles.paperList}>
                {papers.map((paper) => {
                  const typeMeta = getFileTypeMeta(paper, colors);
                  const isDownloading = openingPaperId === paper._id;
                  const sizeLabel = formatFileSize(paper.size);
                  const dateLabel = formatUploadDate(paper.uploadedAt);
                  const displayTitle =
                    paper.title || paper.filename || "Past Paper";
                  const subtitleParts = [paper.subject, paper.paperCode].filter(
                    Boolean
                  );

                  return (
                    <TouchableOpacity
                      key={paper._id}
                      activeOpacity={0.85}
                      disabled={Boolean(openingPaperId)}
                      onPress={() => {
                        void handleOpenPaper(paper);
                      }}
                      style={styles.paperCard}
                    >
                      <View style={styles.paperTopRow}>
                        <View
                          style={[
                            styles.fileIconBox,
                            {
                              backgroundColor: typeMeta.bg,
                              borderColor: typeMeta.border,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={typeMeta.icon}
                            size={24}
                            color={typeMeta.iconColor}
                          />
                        </View>

                        <View style={styles.paperInfo}>
                          <Text style={styles.paperTitle} numberOfLines={2}>
                            {displayTitle}
                          </Text>
                          {subtitleParts.length > 0 ? (
                            <Text style={styles.paperSub} numberOfLines={1}>
                              {subtitleParts.join(" · ")}
                            </Text>
                          ) : null}
                        </View>

                        <View
                          style={[
                            styles.typeBadge,
                            {
                              backgroundColor: typeMeta.bg,
                              borderColor: typeMeta.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.typeBadgeText,
                              { color: typeMeta.iconColor },
                            ]}
                          >
                            {typeMeta.label}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.metaChipsRow}>
                        {paper.year ? (
                          <View style={styles.metaChip}>
                            <MaterialCommunityIcons
                              name="calendar-outline"
                              size={12}
                              color={colors.textMuted}
                            />
                            <Text style={styles.metaChipText}>{paper.year}</Text>
                          </View>
                        ) : null}
                        {paper.session ? (
                          <View style={styles.metaChip}>
                            <MaterialCommunityIcons
                              name="clock-outline"
                              size={12}
                              color={colors.textMuted}
                            />
                            <Text style={styles.metaChipText}>
                              {paper.session}
                            </Text>
                          </View>
                        ) : null}
                        {sizeLabel ? (
                          <View style={styles.metaChip}>
                            <MaterialCommunityIcons
                              name="file-outline"
                              size={12}
                              color={colors.textMuted}
                            />
                            <Text style={styles.metaChipText}>{sizeLabel}</Text>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.paperFooter}>
                        <Text style={styles.dateText}>
                          {dateLabel ? `Uploaded ${dateLabel}` : paper.filename}
                        </Text>

                        <View
                          style={[
                            styles.openBtn,
                            isDownloading && styles.openBtnBusy,
                          ]}
                        >
                          {isDownloading ? (
                            <>
                              <ActivityIndicator
                                size="small"
                                color={colors.accent}
                              />
                              <Text style={styles.openBtnBusyText}>
                                {downloadProgress !== null
                                  ? `${downloadProgress}%`
                                  : "Opening..."}
                              </Text>
                            </>
                          ) : (
                            <>
                              <Text style={styles.openBtnText}>
                                {typeMeta.actionLabel}
                              </Text>
                              <MaterialCommunityIcons
                                name="chevron-right"
                                size={16}
                                color={colors.accent}
                              />
                            </>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Pagination Controls */}
              {totalPages > 1 ? (
                <View style={styles.paginationRow}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={page <= 1 || isFetching}
                    onPress={() => setPage((prev) => Math.max(1, prev - 1))}
                    style={[
                      styles.pageButton,
                      (page <= 1 || isFetching) && styles.pageButtonDisabled,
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
                    disabled={page >= totalPages || isFetching}
                    onPress={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    style={[
                      styles.pageButton,
                      (page >= totalPages || isFetching) &&
                        styles.pageButtonDisabled,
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

        {/* In-App Image Preview Modal (expo-image, zero new native packages) */}
        <Modal
          visible={Boolean(imagePreview)}
          animationType="fade"
          onRequestClose={handleCloseImagePreview}
        >
          <View style={styles.previewBackdrop}>
            <SafeAreaView style={{ flex: 1 }}>
              <View style={styles.previewHeader}>
                <View style={styles.previewHeaderCopy}>
                  <Text style={styles.previewTitle} numberOfLines={1}>
                    {imagePreview?.paper?.title ||
                      imagePreview?.paper?.filename ||
                      "Past Paper"}
                  </Text>
                  <Text style={styles.previewSub} numberOfLines={1}>
                    {[
                      imagePreview?.paper?.subject,
                      imagePreview?.paper?.year,
                      imagePreview?.paper?.session,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    void handleOpenExternalPreview();
                  }}
                  style={styles.previewActionBtn}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons
                    name="open-in-new"
                    size={19}
                    color={colors.textPrimary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleCloseImagePreview}
                  style={styles.previewActionBtn}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={21}
                    color={colors.textPrimary}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.previewImageWrap}>
                {imagePreview?.uri ? (
                  <Image
                    source={{ uri: imagePreview.uri }}
                    style={styles.previewImage}
                    contentFit="contain"
                    transition={150}
                  />
                ) : null}
              </View>
            </SafeAreaView>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 112,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 16,
      paddingTop: 4,
    },
    headerCopy: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 25,
      fontWeight: "800",
      letterSpacing: -0.4,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
    filterToggleBtn: {
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 13,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    filterToggleBtnActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    filterToggleText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    filterToggleTextActive: {
      color: colors.buttonText,
    },
    filterActiveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.buttonText,
    },
    subjectRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingBottom: 14,
    },
    subjectPill: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    subjectPillSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    subjectPillText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    subjectPillTextSelected: {
      color: colors.buttonText,
      fontWeight: "700",
    },
    filterPanel: {
      padding: 16,
      marginBottom: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    panelKicker: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
      marginBottom: 12,
    },
    fieldLabel: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: "600",
      marginBottom: 6,
    },
    fieldSpacing: {
      marginTop: 12,
    },
    twoColRow: {
      flexDirection: "row",
      gap: 10,
    },
    col: {
      flex: 1,
    },
    input: {
      minHeight: 44,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 11,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      color: colors.textPrimary,
      fontSize: 13.5,
    },
    sessionPresetRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 10,
    },
    sessionChip: {
      paddingHorizontal: 11,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    sessionChipSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    sessionChipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    sessionChipTextSelected: {
      color: colors.accent,
      fontWeight: "700",
    },
    panelActions: {
      flexDirection: "row",
      gap: 10,
      marginTop: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    resetButton: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 18,
      borderRadius: 11,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    resetButtonText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
    },
    applyButton: {
      flex: 1,
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 11,
      backgroundColor: colors.accent,
    },
    applyButtonText: {
      color: colors.buttonText,
      fontSize: 13.5,
      fontWeight: "700",
    },
    summaryStrip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingHorizontal: 2,
      marginBottom: 12,
    },
    summaryLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      minWidth: 0,
    },
    countText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    activeFilterText: {
      color: colors.textMuted,
      fontSize: 12.5,
      marginLeft: 6,
      flexShrink: 1,
    },
    clearLink: {
      color: colors.accent,
      fontSize: 12.5,
      fontWeight: "700",
    },
    paperList: {
      gap: 11,
    },
    paperCard: {
      padding: 15,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      ...Platform.select({
        ios: {
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        android: { elevation: 2 },
      }),
    },
    paperTopRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
    },
    fileIconBox: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
    },
    paperInfo: {
      flex: 1,
      minWidth: 0,
    },
    paperTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      lineHeight: 20,
      fontWeight: "700",
    },
    paperSub: {
      color: colors.textSecondary,
      fontSize: 12.5,
      marginTop: 2,
    },
    typeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 7,
      borderWidth: 1,
    },
    typeBadgeText: {
      fontSize: 10.5,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    metaChipsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
      marginTop: 12,
    },
    metaChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    metaChipText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: "600",
    },
    paperFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginTop: 12,
      paddingTop: 11,
      borderTopWidth: 1,
      borderTopColor: colors.rowDivider,
    },
    dateText: {
      flex: 1,
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: "500",
    },
    openBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 9,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    openBtnBusy: {
      paddingHorizontal: 10,
    },
    openBtnText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "700",
    },
    openBtnBusyText: {
      color: colors.accent,
      fontSize: 11.5,
      fontWeight: "700",
      marginLeft: 2,
    },
    stateCard: {
      alignItems: "center",
      paddingVertical: 28,
      paddingHorizontal: 22,
      marginTop: 6,
      borderRadius: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    stateIconBox: {
      width: 56,
      height: 56,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 14,
    },
    stateIconAccent: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accentBorder,
    },
    stateIconDanger: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    stateTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "700",
      textAlign: "center",
    },
    stateText: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 20,
      textAlign: "center",
      marginTop: 7,
    },
    primaryButton: {
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 16,
      paddingHorizontal: 22,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    primaryButtonText: {
      color: colors.buttonText,
      fontSize: 13.5,
      fontWeight: "700",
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
      paddingHorizontal: 13,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    pageButtonDisabled: {
      opacity: 0.45,
    },
    pageButtonText: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: "600",
    },
    pageButtonTextDisabled: {
      color: colors.textMuted,
    },
    pageInfo: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
    },
    previewBackdrop: {
      flex: 1,
      backgroundColor: colors.backgroundStart,
    },
    previewHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.rowDivider,
      backgroundColor: colors.surface,
    },
    previewHeaderCopy: {
      flex: 1,
      minWidth: 0,
    },
    previewTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: "700",
    },
    previewSub: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    previewActionBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    previewImageWrap: {
      flex: 1,
      padding: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    previewImage: {
      width: "100%",
      height: "100%",
    },
  });
