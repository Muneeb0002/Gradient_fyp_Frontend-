import { toast } from "../src/store/useToastStore";
import { saveAuthSession } from "./authSession";
import { registerAndSaveFcmToken } from "./notifications";
import { getProfile, saveProfile } from "./storage";

export async function persistPortalLogin(data, formEmail) {
  const role = data?.role ?? "user";
  await saveAuthSession({ role, token: data?.token });

  const user = data?.user;

  const apiFirstName = user?.firstName || user?.displayName?.split?.(" ")?.[0] || "";
  const apiEmail = user?.email || formEmail || "";
  const profile = await getProfile();
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.displayName ||
    profile?.displayName ||
    apiFirstName ||
    "User";

  await saveProfile({
    displayName: displayName.trim() || "User",
    email: apiEmail || profile?.email || "",
    photoUri: profile?.photoUri || user?.profileImage || "",
  });

  void registerAndSaveFcmToken().catch(() => {});

  return role;
}

export function navigateAfterLogin(navigator, role, firstNameToShow) {
  toast.success(`${firstNameToShow} login successful`, {
    title: "Welcome back",
  });
  if (navigator?.replace) {
    navigator.replace("/(tabs)");
    return;
  }
  if (navigator?.reset) {
    navigator.reset({
      index: 0,
      routes: [{ name: "(tabs)" }],
    });
  }
}
