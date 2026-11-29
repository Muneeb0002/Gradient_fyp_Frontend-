import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Typography from "../../constants/Typography";
import { getApiErrorMessage } from "../../lib/apiErrors";
import { useBroadcastNotification } from "../../src/hooks/useBroadcastNotification";
import { useThemeStore, useThemedStyles } from "../../src/store/useThemeStore";
import InputField from "../auth/InputField";
import PrimaryButton from "../auth/PrimaryButton";
import SectionCard from "../shared/SectionCard";
import ThemedConfirmModal from "../shared/ThemedConfirmModal";
import ThemedMessageModal from "../shared/ThemedMessageModal";
import AdminScreenShell from "./AdminScreenShell";
import PortalPageHeader from "./PortalPageHeader";

function formatBroadcastResult(res) {
  const baseMessage =
    res?.message || "Broadcast notification sent to registered devices.";
  const details = [];
  const delivered =
    typeof res?.result?.successCount === "number"
      ? res.result.successCount
      : typeof res?.successCount === "number"
        ? res.successCount
        : null;
  const failed =
    typeof res?.result?.failureCount === "number"
      ? res.result.failureCount
      : typeof res?.failureCount === "number"
        ? res.failureCount
        : null;

  if (delivered !== null) {
    details.push(`Delivered: ${delivered}`);
  }
  if (typeof res?.savedCount === "number") {
    details.push(`Inbox saved: ${res.savedCount}`);
  }
  if (failed !== null && failed > 0) {
    details.push(`Failed: ${failed}`);
  }

  return details.length > 0 ? `${baseMessage}\n\n${details.join(" · ")}` : baseMessage;
}

export default function BroadcastNotificationScreen({ accent }) {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const styles = useThemedStyles(makeStyles);
  const resolvedAccent = accent || colors.primary;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState({ title: "", body: "" });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [resultModal, setResultModal] = useState(null);

  const { mutate, isPending } = useBroadcastNotification();

  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();

  const handleOpenConfirm = () => {
    const nextErrors = { title: "", body: "" };
    if (!trimmedTitle) nextErrors.title = "Notification title is required.";
    if (!trimmedBody) nextErrors.body = "Notification message is required.";

    if (nextErrors.title || nextErrors.body) {
      setErrors(nextErrors);
      return;
    }

    setErrors({ title: "", body: "" });
    setConfirmVisible(true);
  };

  const handleSendBroadcast = () => {
    mutate(
      {
        title: trimmedTitle,
        body: trimmedBody,
      },
      {
        onSuccess: (res) => {
          setConfirmVisible(false);
          setTitle("");
          setBody("");
          setResultModal({
            title: "Broadcast sent",
            message: formatBroadcastResult(res),
          });
        },
        onError: (err) => {
          setConfirmVisible(false);
          setResultModal({
            title: "Broadcast failed",
            message: getApiErrorMessage(
              err,
              "Could not send broadcast notification. Please try again."
            ),
          });
        },
      }
    );
  };

  return (
    <AdminScreenShell>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <PortalPageHeader
          title="Broadcast notification"
          subtitle="Send a push alert to all registered devices"
          icon="bullhorn-outline"
          accent={resolvedAccent}
          onBack={() => router.back()}
        />

        <SectionCard label="Compose message" icon="message-text-outline">
          <InputField
            label="Notification Title"
            placeholder="e.g. Exam Schedule Update"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
            }}
            maxLength={100}
            error={errors.title}
          />

          <View style={styles.bodyGroup}>
            <Text style={styles.bodyLabel}>Message Body</Text>
            <TextInput
              value={body}
              onChangeText={(text) => {
                setBody(text);
                if (errors.body) setErrors((prev) => ({ ...prev, body: "" }));
              }}
              placeholder="Write the announcement for all students and users..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
              style={[
                styles.bodyInput,
                errors.body ? styles.bodyInputError : null,
              ]}
            />
            {errors.body ? (
              <Text style={styles.errorText}>{errors.body}</Text>
            ) : null}
          </View>
        </SectionCard>

        <SectionCard
          label="Notification preview"
          icon="bell-ring-outline"
          style={styles.previewSection}
        >
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={styles.previewBadge}>
                <MaterialCommunityIcons
                  name="bell-outline"
                  size={15}
                  color={colors.accent}
                />
              </View>
              <Text style={styles.previewAppName}>GRADIANT · now</Text>
            </View>
            <Text style={styles.previewTitle} numberOfLines={2}>
              {trimmedTitle || "Notification title preview"}
            </Text>
            <Text style={styles.previewBody} numberOfLines={3}>
              {trimmedBody ||
                "Your broadcast message will appear here before sending."}
            </Text>
          </View>
        </SectionCard>

        <View style={styles.submitWrap}>
          <PrimaryButton
            title="Send Broadcast"
            handlePress={handleOpenConfirm}
            isLoading={isPending}
            noMargin
          />
        </View>
      </KeyboardAvoidingView>

      <ThemedConfirmModal
        visible={confirmVisible}
        title="Send broadcast?"
        message="This will send a push notification to every user with notifications enabled."
        cancelLabel="Cancel"
        confirmLabel="Send"
        loading={isPending}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={handleSendBroadcast}
      />

      <ThemedMessageModal
        visible={!!resultModal}
        title={resultModal?.title ?? ""}
        message={resultModal?.message ?? ""}
        onClose={() => setResultModal(null)}
        confirmLabel="OK"
      />
    </AdminScreenShell>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    bodyGroup: {
      marginBottom: 4,
    },
    bodyLabel: {
      color: colors.textSecondary,
      marginBottom: 8,
      fontSize: 14,
      fontWeight: "500",
    },
    bodyInput: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      color: colors.textPrimary,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 16,
      fontSize: 15,
      minHeight: 116,
    },
    bodyInputError: {
      borderColor: colors.danger,
    },
    errorText: {
      color: colors.danger,
      fontSize: 12,
      marginTop: 6,
      fontWeight: "600",
    },
    previewSection: {
      marginTop: 16,
    },
    previewCard: {
      backgroundColor: colors.surfaceAlt,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 14,
    },
    previewHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    previewBadge: {
      width: 24,
      height: 24,
      borderRadius: 8,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 8,
    },
    previewAppName: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.4,
    },
    previewTitle: {
      color: colors.textPrimary,
      ...Typography.cardTitle,
      fontSize: 15,
      marginBottom: 4,
    },
    previewBody: {
      color: colors.textSecondary,
      ...Typography.bodySmall,
      lineHeight: 20,
    },
    submitWrap: {
      marginTop: 20,
    },
  });
