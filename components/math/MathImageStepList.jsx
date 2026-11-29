import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchConceptByKey } from "../../src/maths.api.js/fetchConceptByKey.api";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";

function ConceptPanel({ conceptKey, onClose }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const {
    data: concept,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["mathConcept", conceptKey],
    queryFn: () => fetchConceptByKey(conceptKey),
    enabled: !!conceptKey,
    staleTime: 1000 * 60 * 30,
  });

  if (isLoading) {
    return (
      <View style={styles.conceptBox}>
        <View style={styles.conceptHeaderRow}>
          <Text style={styles.conceptSectionTitle}>Concept</Text>
          <TouchableOpacity onPress={onClose} hitSlop={8}>
            <Text style={styles.conceptClose}>Close</Text>
          </TouchableOpacity>
        </View>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 6 }} />
      </View>
    );
  }

  if (isError || !concept) {
    return (
      <View style={styles.conceptBox}>
        <Text style={styles.conceptError}>Could not load this concept.</Text>
        <TouchableOpacity onPress={onClose} hitSlop={8}>
          <Text style={styles.conceptClose}>Close</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.conceptBox}>
      <View style={styles.conceptHeaderRow}>
        <Text style={styles.conceptSectionTitle}>Concept</Text>
        <TouchableOpacity onPress={onClose} hitSlop={8}>
          <Text style={styles.conceptClose}>Close</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.conceptTitle}>{concept.title}</Text>
      <Text style={styles.conceptExplanation}>{concept.explanation}</Text>
      {concept.example ? (
        <Text style={styles.conceptExample}>Example: {concept.example}</Text>
      ) : null}
    </View>
  );
}

export default function MathImageStepList({ steps = [] }) {
  const styles = useThemedStyles(makeStyles);
  const [openStepIndex, setOpenStepIndex] = useState(null);

  const toggleConcept = (index, key) => {
    if (!key) return;
    setOpenStepIndex((prev) => (prev === index ? null : index));
  };

  return (
    <View>
      <Text style={styles.stepsHint}>
        Tap a step with 💡 to see the concept right here.
      </Text>
      {steps.map((step, index) => {
        const isOpen = openStepIndex === index;

        return (
          <View key={`${step.step_number}-${index}`} style={styles.stepBlock}>
            <TouchableOpacity
              style={[styles.stepContainer, isOpen && styles.stepContainerActive]}
              onPress={() => toggleConcept(index, step.concept_key)}
              activeOpacity={step.concept_key ? 0.7 : 1}
              disabled={!step.concept_key}
            >
              <View style={styles.stepHeaderRow}>
                <Text style={styles.stepHeader}>Step {step.step_number}</Text>
                {step.concept_key ? (
                  <Text style={styles.viewConceptTag}>
                    {isOpen ? "Hide concept" : "💡 View concept"}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.stepDesc}>{step.description}</Text>
              <View style={styles.expressionBox}>
                <Text style={styles.expressionText}>{step.expression}</Text>
              </View>
            </TouchableOpacity>

            {isOpen && step.concept_key ? (
              <ConceptPanel
                conceptKey={step.concept_key}
                onClose={() => setOpenStepIndex(null)}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    stepsHint: {
      color: colors.textMuted,
      fontSize: 12,
      marginBottom: 14,
      lineHeight: 17,
    },
    stepBlock: { marginBottom: 4 },
    stepContainer: {
      marginBottom: 8,
      borderLeftWidth: 2,
      borderLeftColor: colors.accent,
      paddingLeft: 15,
      paddingVertical: 4,
    },
    stepContainerActive: { borderLeftColor: colors.primary },
    stepHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 8,
    },
    stepHeader: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: "800",
      textTransform: "uppercase",
      marginBottom: 4,
    },
    stepDesc: { color: colors.textSecondary, fontSize: 14, marginBottom: 8 },
    expressionBox: {
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 12,
      borderRadius: 10,
    },
    expressionText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      lineHeight: 24,
      fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    },
    viewConceptTag: { color: colors.accent, fontSize: 11, fontWeight: "700" },
    conceptBox: {
      marginLeft: 15,
      marginBottom: 16,
      marginTop: 4,
      padding: 14,
      borderRadius: 14,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    conceptHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    conceptSectionTitle: {
      color: colors.accent,
      fontWeight: "800",
      fontSize: 12,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    conceptClose: { color: colors.danger, fontWeight: "700", fontSize: 13 },
    conceptTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      marginBottom: 6,
    },
    conceptExplanation: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
    },
    conceptExample: {
      color: colors.accent,
      fontSize: 13,
      fontStyle: "italic",
      marginTop: 8,
    },
    conceptError: { color: colors.danger, fontSize: 13 },
  });
