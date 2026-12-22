import { create } from "zustand";

const VALID_TYPES = new Set(["success", "error", "info"]);
const DEFAULT_DURATION = 3200;

let dismissTimer = null;

function clearDismissTimer() {
  if (dismissTimer) {
    clearTimeout(dismissTimer);
    dismissTimer = null;
  }
}

export const useToastStore = create((set) => ({
  visible: false,
  type: "info",
  title: "",
  message: "",
  id: 0,

  showToast: ({
    type = "info",
    title = "",
    message = "",
    duration = DEFAULT_DURATION,
  } = {}) => {
    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanTitle && !cleanMessage) return;

    const normalizedType =
      typeof type === "string" ? type.trim().toLowerCase() : "info";
    const safeType = VALID_TYPES.has(normalizedType) ? normalizedType : "info";

    clearDismissTimer();

    set((state) => ({
      visible: true,
      type: safeType,
      title: cleanTitle,
      message: cleanMessage,
      id: state.id + 1,
    }));

    const safeDuration =
      typeof duration === "number" && Number.isFinite(duration) && duration > 0
        ? duration
        : DEFAULT_DURATION;

    dismissTimer = setTimeout(() => {
      dismissTimer = null;
      set({ visible: false });
    }, safeDuration);
  },

  hideToast: () => {
    clearDismissTimer();
    set({ visible: false });
  },
}));

/**
 * Imperative toast helper usable from screens, hooks, or API handlers.
 */
export const toast = {
  show: (options) => useToastStore.getState().showToast(options),
  success: (message, options = {}) =>
    useToastStore.getState().showToast({
      ...options,
      type: "success",
      message,
    }),
  error: (message, options = {}) =>
    useToastStore.getState().showToast({
      ...options,
      type: "error",
      message,
    }),
  info: (message, options = {}) =>
    useToastStore.getState().showToast({
      ...options,
      type: "info",
      message,
    }),
  hide: () => useToastStore.getState().hideToast(),
};
