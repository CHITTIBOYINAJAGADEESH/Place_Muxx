import { createSlice } from "@reduxjs/toolkit";

const safeParseJSON = (item) => {
  if (!item || item === "undefined" || item === "null") return null;
  try {
    return JSON.parse(item);
  } catch (error) {
    console.error("Failed to parse local storage item", error);
    return null;
  }
};

const getSafeToken = (key) => {
  const item = localStorage.getItem(key);
  if (!item || item === "undefined" || item === "null") return null;
  return item;
};

const initialState = {
  user: safeParseJSON(localStorage.getItem("user")),
  accessToken: getSafeToken("access_token"),
  refreshToken: getSafeToken("refresh_token"),
  isAuthenticated: !!getSafeToken("access_token"),
  isLoading: false,
  pendingEmail: null,
  otpPurpose: "VERIFY",
  consentAccepted: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLoading(state, action) {
      state.isLoading = action.payload;
    },
    setPendingEmail(state, action) {
      state.pendingEmail = action.payload.email;
      state.otpPurpose = action.payload.purpose;
    },
    loginSuccess(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      state.isLoading = false;
      localStorage.setItem("access_token", action.payload.accessToken);
      localStorage.setItem("refresh_token", action.payload.refreshToken);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    setConsentAccepted(state) {
      state.consentAccepted = true;
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.pendingEmail = null;
      state.consentAccepted = false;
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
    },
  },
});

export const {
  setLoading,
  setPendingEmail,
  loginSuccess,
  setConsentAccepted,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
