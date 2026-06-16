import apiClient from "./client";

export const authApi = {
  // Generic register (role passed in body)
  register: (payload) => apiClient.post("/auth/register", payload),

  // Role-specific register endpoints
  registerStudent: (payload) =>
    apiClient.post("/auth/register/student", payload),

  registerCollege: (payload) =>
    apiClient.post("/auth/register/college", payload),

  registerInstructor: (payload) =>
    apiClient.post("/auth/register/instructor", payload),

  registerCompany: (payload) =>
    apiClient.post("/auth/register/company", payload),

  registerAdmin: (payload) =>
    apiClient.post("/auth/register/admin", payload),

  // Login
  login: (payload) => apiClient.post("/auth/login", payload),

  // OTP
  sendOtp: (payload) => apiClient.post("/auth/send-otp", payload),

  verifyOTP: (payload) => apiClient.post("/auth/verify-otp", payload),

  // Tokens
  refreshToken: (refreshToken) =>
    apiClient.post("/auth/refresh", { refresh_token: refreshToken }),

  // Logout
  logout: (refreshToken) =>
    apiClient.post("/auth/logout", { refresh_token: refreshToken }),

  // Consent
  recordConsent: (consents) => apiClient.post("/auth/consent", { consents }),

  // Forgot password flow
  forgotPassword: (payload) => apiClient.post("/auth/forgot-password", payload),

  resetPassword: (payload) => apiClient.post("/auth/reset-password", payload),
};
