import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profile: null,
  verificationStatus: null,
  isProfileLoading: false,
  profileError: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setProfileLoading(state, action) {
      state.isProfileLoading = action.payload;
    },
    setProfile(state, action) {
      state.profile = action.payload.profile;
      state.verificationStatus = action.payload.verificationStatus;
      state.isProfileLoading = false;
      state.profileError = null;
    },
    setProfileError(state, action) {
      state.profileError = action.payload;
      state.isProfileLoading = false;
    },
    clearProfile(state) {
      state.profile = null;
      state.verificationStatus = null;
      state.profileError = null;
    },
  },
});

export const { setProfileLoading, setProfile, setProfileError, clearProfile } =
  userSlice.actions;

export default userSlice.reducer;
