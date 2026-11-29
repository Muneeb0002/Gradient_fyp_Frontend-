import { useRouter } from "expo-router";
import { useState } from "react";
import { getApiErrorMessage } from "../../lib/apiErrors";
import {
  navigateAfterLogin,
  persistPortalLogin,
} from "../../lib/completePortalLogin";
import { requestGoogleIdToken } from "../../lib/googleAuth";
import { useGoogleLogin } from "./useGoogleLogin";

/**
 * Shared Google Sign-In flow for Login and Sign Up screens.
 */
export function useGoogleSignInFlow() {
  const router = useRouter();
  const { mutateAsync: googleLogin, isPending: isVerifyingWithServer } = useGoogleLogin();
  const [isPickingAccount, setIsPickingAccount] = useState(false);

  const isGooglePending = isPickingAccount || isVerifyingWithServer;

  const startGoogleSignIn = async ({ onError } = {}) => {
    if (isGooglePending) return;

    setIsPickingAccount(true);
    let idToken = null;
    try {
      const result = await requestGoogleIdToken();
      if (result.cancelled || !result.idToken) {
        return;
      }
      idToken = result.idToken;
    } catch (err) {
      onError?.(getApiErrorMessage(err, "Google sign-in failed. Please try again."));
      return;
    } finally {
      setIsPickingAccount(false);
    }

    try {
      const data = await googleLogin({ idToken });
      const role = await persistPortalLogin(data, data?.user?.email);
      const firstNameToShow =
        data?.user?.firstName ||
        data?.user?.displayName?.split?.(" ")?.[0] ||
        "User";
      navigateAfterLogin(router, role, firstNameToShow);
    } catch (err) {
      onError?.(getApiErrorMessage(err, "Google sign-in failed. Please try again."));
    }
  };

  return {
    isGooglePending,
    startGoogleSignIn,
  };
}

