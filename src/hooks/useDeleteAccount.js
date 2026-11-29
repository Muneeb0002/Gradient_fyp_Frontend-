import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clearAuthSession } from "../../lib/authSession";
import { clearProfile } from "../../lib/storage";
import { deleteAccount } from "../auth.api.js/deleteAccount.api.js";

/**
 * Deletes the signed-in student account, clears local auth/profile storage,
 * signs out any active Google session, and clears React Query cache.
 */
export const useDeleteAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: async () => {
      await clearAuthSession();
      await clearProfile();
      queryClient.clear();
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
};

