import apiClient from "./client";

export const notificationApi = {
  getNotifications: async () => {
    const response = await apiClient.get("/notifications");
    return response.data;
  },
  markAllAsRead: async () => {
    const response = await apiClient.post("/notifications/mark-read");
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },
  deleteNotification: async (id) => {
    const response = await apiClient.delete(`/notifications/${id}`);
    return response.data;
  },
};
