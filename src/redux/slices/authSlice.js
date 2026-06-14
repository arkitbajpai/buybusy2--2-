/**
 * authSlice.js
 * Manages user authentication state using Redux Toolkit.
 * Handles login, signup, and logout via createAsyncThunk.
 * Uses localStorage to simulate a persistent user database.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * loginUserThunk
 * Simulates an async login API call.
 * Checks stored users in localStorage and validates credentials.
 */
export const loginUserThunk = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 600)); // simulate network delay

      const users = JSON.parse(localStorage.getItem("buybusy_users") || "[]");
      const user = users.find(
        (u) => u.email === email && u.password === password
      );

      if (!user) {
        return rejectWithValue("Invalid email or password.");
      }

      // Return safe user object (no password)
      return { name: user.name, email: user.email };
    } catch (err) {
      return rejectWithValue("Login failed. Please try again.");
    }
  }
);

/**
 * signupUserThunk
 * Simulates an async signup API call.
 * Stores new user in localStorage if email is not already taken.
 */
export const signupUserThunk = createAsyncThunk(
  "auth/signupUser",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 600));

      const users = JSON.parse(localStorage.getItem("buybusy_users") || "[]");
      const exists = users.find((u) => u.email === email);

      if (exists) {
        return rejectWithValue("An account with this email already exists.");
      }

      const newUser = { name, email, password };
      localStorage.setItem(
        "buybusy_users",
        JSON.stringify([...users, newUser])
      );

      return { name, email };
    } catch (err) {
      return rejectWithValue("Signup failed. Please try again.");
    }
  }
);

// ─── Initial State ─────────────────────────────────────────────────────────────

const initialState = {
  user: JSON.parse(localStorage.getItem("buybusy_current_user") || "null"),
  isLoading: false,
  error: null,
};

// ─── Slice ─────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /**
     * logoutUser
     * Clears the current user from state and localStorage.
     */
    logoutUser(state) {
      state.user = null;
      state.error = null;
      localStorage.removeItem("buybusy_current_user");
      toast.info("Logged out successfully.");
    },
    /**
     * clearAuthError
     * Resets the error field (called on unmount / navigation).
     */
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Login ──────────────────────────────────────────────────────────────────
    builder
      .addCase(loginUserThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        localStorage.setItem(
          "buybusy_current_user",
          JSON.stringify(action.payload)
        );
        toast.success(`Welcome back, ${action.payload.name}!`);
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      });

    // ── Signup ─────────────────────────────────────────────────────────────────
    builder
      .addCase(signupUserThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signupUserThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        localStorage.setItem(
          "buybusy_current_user",
          JSON.stringify(action.payload)
        );
        toast.success(`Account created! Welcome, ${action.payload.name}!`);
      })
      .addCase(signupUserThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      });
  },
});

export const { logoutUser, clearAuthError } = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

/** Returns the current authenticated user object or null */
export const selectUser = (state) => state.auth.user;

/** Returns true if an auth operation is in progress */
export const selectAuthLoading = (state) => state.auth.isLoading;

/** Returns the latest auth error message */
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
