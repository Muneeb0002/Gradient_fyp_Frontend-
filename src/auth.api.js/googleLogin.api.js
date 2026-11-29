import api from "../api/axios.api.js";

/**
 * Exchange a Google Sign-In ID token for an app session from the backend.
 */
export const googleLoginUser = async ({ idToken }) => {
  const response = await api.post("/users/google-login", { idToken });
  return response.data;
};

