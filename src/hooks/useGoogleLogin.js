import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation } from "@tanstack/react-query";
import { AUTH_KEYS } from "../../lib/authSession";
import { googleLoginUser } from "../auth.api.js/googleLogin.api.js";

/**
 * React Query mutation hook for Google Sign-In authentication.
 */
export const useGoogleLogin = () => {
  return useMutation({
    mutationFn: googleLoginUser,
    onSuccess: async (data) => {
      if (data?.role) {
        await AsyncStorage.setItem(AUTH_KEYS.ROLE, data.role);
      }
      if (data?.token) {
        await AsyncStorage.setItem(AUTH_KEYS.TOKEN, data.token);
      }
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
};

