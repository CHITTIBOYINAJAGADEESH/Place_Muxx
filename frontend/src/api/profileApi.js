import apiClient from "./client";

export const profileApi = {
  getMyProfile: () => apiClient.get("/profile/me"),
  updateProfile: (data) => apiClient.put("/profile/me", data),
};
