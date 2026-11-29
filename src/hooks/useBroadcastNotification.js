import { useMutation } from "@tanstack/react-query";
import { sendBroadcastNotification } from "../notifications.api";

/**
 * React Query mutation hook for sending admin broadcast push notifications.
 */
export const useBroadcastNotification = () => {
  return useMutation({
    mutationFn: sendBroadcastNotification,
    onError: () => {
      /* Errors are surfaced cleanly by the calling screen modal. */
    },
  });
};

