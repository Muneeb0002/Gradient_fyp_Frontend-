import { StyleSheet, Text } from "react-native";
import { splitAnswerParagraphs } from "../../lib/chatHistoryUtils";
import { sanitizeDisplayText } from "../../lib/displayText";
import { useThemedStyles } from "../../src/store/useThemeStore";
import EconomicsPartsView from "./EconomicsPartsView.js";
import EconomicsMCQView from "./Economicsmcqview.js";
import MapAnswerView, { hasGeoData } from "./MapAnswerView.js";
import MathStepsView from "./MathStepsView.js";

function hasSteps(response) {
  return Array.isArray(response?.steps) && response.steps.length > 0;
}

function hasParts(response) {
  return (
    Array.isArray(response?.detected_parts) &&
    response.detected_parts.length > 0
  );
}

function hasMCQ(response) {
  return response?.correct_option != null;
}

export default function AnswerRenderer({ chat }) {
  const styles = useThemedStyles(makeStyles);
  const response = chat.response;

  if (hasGeoData(response)) {
    return <MapAnswerView response={response} />;
  }

  if (hasMCQ(response)) {
    return <EconomicsMCQView response={response} />;
  }

  if (hasParts(response)) {
    return <EconomicsPartsView response={response} />;
  }

  if (hasSteps(response)) {
    return <MathStepsView response={response} />;
  }

  const paragraphs = splitAnswerParagraphs(chat.answer);
  return paragraphs.map((para, i) => (
    <Text key={`p-${i}`} style={styles.assistantText}>
      {sanitizeDisplayText(para)}
    </Text>
  ));
}

const makeStyles = (colors) =>
  StyleSheet.create({
    assistantText: {
      color: colors.textSecondary,
      fontSize: 15,
      lineHeight: 24,
      marginBottom: 10,
    },
  });
