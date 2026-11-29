import { Platform, TurboModuleRegistry } from "react-native";

let configured = false;

function getGoogleSignInPackage() {
  if (Platform.OS === "web") return null;

  // Guard before requiring because the package calls TurboModuleRegistry.getEnforcing
  // at module evaluation time and would crash older dev builds or web bundles.
  if (!TurboModuleRegistry.get("RNGoogleSignin")) {
    return null;
  }

  return require("@react-native-google-signin/google-signin");
}

function ensureConfigured(GoogleSignin) {
  if (configured) return;

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  if (!webClientId) {
    throw new Error(
      "Google Sign-In is not configured. Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to your .env file."
    );
  }

  GoogleSignin.configure({ webClientId });
  configured = true;
}

/**
 * Prompt the native Google account chooser and return the user's Google ID token.
 * Returns `{ cancelled: true, idToken: null }` if the user dismisses the prompt.
 */
export async function requestGoogleIdToken() {
  const pkg = getGoogleSignInPackage();
  if (!pkg) {
    if (Platform.OS === "web") {
      throw new Error("Google Sign-In is only available on mobile builds right now.");
    }
    throw new Error(
      "Google Sign-In requires a rebuilt dev client. Run a fresh Android build first."
    );
  }

  const {
    GoogleSignin,
    statusCodes,
    isErrorWithCode,
    isSuccessResponse,
    isCancelledResponse,
  } = pkg;

  ensureConfigured(GoogleSignin);

  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();

    if (isCancelledResponse(response) || !isSuccessResponse(response)) {
      return { cancelled: true, idToken: null };
    }

    const idToken = response.data?.idToken;
    if (!idToken) {
      throw new Error(
        "Google Sign-In did not return an ID token. Verify your Web Client ID and Firebase SHA-1."
      );
    }

    return { cancelled: false, idToken };
  } catch (err) {
    if (isErrorWithCode(err)) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        return { cancelled: true, idToken: null };
      }
      if (err.code === statusCodes.IN_PROGRESS) {
        throw new Error("Google Sign-In is already in progress.");
      }
      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error("Google Play Services is unavailable or needs an update.");
      }
    }
    throw err;
  }
}

/**
 * Sign out of the cached Google session on app logout so users can switch accounts.
 */
export async function signOutGoogleSafely() {
  try {
    const pkg = getGoogleSignInPackage();
    if (!pkg) return;

    const { GoogleSignin } = pkg;
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
    if (!webClientId) return;

    ensureConfigured(GoogleSignin);
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch {
    // Logout should never fail because of Google SDK cleanup.
  }
}

