import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DARK_COLORS, LIGHT_COLORS } from "../../constants/Colors";

export const getThemeColors = (mode) =>
  mode === "light" ? LIGHT_COLORS : DARK_COLORS;

export const useThemeStore = create(
  persist(
    (set, get) => ({
      mode: "dark",
      colors: DARK_COLORS,
      setMode: (mode) => {
        const nextMode = mode === "light" ? "light" : "dark";
        set({ mode: nextMode, colors: getThemeColors(nextMode) });
      },
      toggleTheme: () => {
        const nextMode = get().mode === "light" ? "dark" : "light";
        set({ mode: nextMode, colors: getThemeColors(nextMode) });
      },
    }),
    {
      name: "@gradiant/theme",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setMode(state.mode);
        }
      },
    }
  )
);

/** Memoizes StyleSheet creation against the active Zustand theme palette. */
export function useThemedStyles(makeStyles) {
  const colors = useThemeStore((s) => s.colors);
  return useMemo(() => makeStyles(colors), [colors, makeStyles]);
}

