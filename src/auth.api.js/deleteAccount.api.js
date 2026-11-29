import api from "../api/axios.api.js";

/** Deletes the currently authenticated user account and associated data. */
export const deleteAccount = async () => {
  const response = await api.delete("/users/delete-account");
  return response.data;
};

