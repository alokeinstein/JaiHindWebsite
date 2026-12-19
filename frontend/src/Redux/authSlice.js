import { createSlice } from "@reduxjs/toolkit";

const storedAuth = localStorage.getItem("auth");

let initialState = { isLoggedIn: false, user: null, accessToken: null };

if (storedAuth) {
  try {
    const parsed = JSON.parse(storedAuth);
    initialState = {
      isLoggedIn: parsed.isLoggedIn || false,
      user: parsed.user || null,
      accessToken: parsed.accessToken || parsed.user?.accessToken || null,
    };
  } catch (error) {
    console.error("Failed to parse stored auth:", error);
    localStorage.removeItem("auth");
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      state.isLoggedIn = true;
      state.user = action.payload;
      state.accessToken = action.payload.accessToken;

      // Save to localStorage
      localStorage.setItem(
        "auth",
        JSON.stringify({
          isLoggedIn: true,
          user: action.payload,
          accessToken: action.payload.accessToken,
        })
      );
    },

    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.accessToken = null;

      // Remove from localStorage
      localStorage.removeItem("auth");
    },

    // New action to update only the access token (used by fetchWrapper)
    updateAccessToken: (state, action) => {
      state.accessToken = action.payload;

      // Update user's accessToken as well
      if (state.user) {
        state.user.accessToken = action.payload;
      }

      // Update localStorage
      const auth = localStorage.getItem("auth");
      if (auth) {
        try {
          const parsed = JSON.parse(auth);
          parsed.accessToken = action.payload;
          if (parsed.user) {
            parsed.user.accessToken = action.payload;
          }
          localStorage.setItem("auth", JSON.stringify(parsed));
        } catch (error) {
          console.error("Failed to update token in localStorage:", error);
        }
      }
    },
  },
});

export const { login, logout, updateAccessToken } = authSlice.actions;
export default authSlice.reducer;