/**
 * authSlice.js
 * Manages user authentication state using Redux Toolkit.
 * Handles login, signup, and logout with async thunks.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

// Simulated user database stored in localStorage for persistence
const getUsersFromStorage = () => {
  const users = localStorage.getItem("buybusy_users");
  return users ? JSON.parse(users) : [
    { id: "1", name: "Demo User", email: "demo@buybusy.com", password: "demo123" }
  ];
};

const saveUsersToStorage = (users) => {
  localStorage.setItem("buybusy_users", JSON.stringify(users));
};

/**
 * Async thunk for user login.
 * Validates credentials against stored users.
 */
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    // Simulate API delay
    await new Promise((res) => setTimeout(res, 800));
    const users = getUsersFromStorage();
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      return rejectWithValue("Invalid email or password. Please try again.");
    }
    const { password: _, ...safeUser } = user;
    return safeUser;
  }
);

/**
 * Async thunk for user signup.
 * Creates a new user if email is not already registered.
 */
export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async ({ name, email, password }, { rejectWithValue }) => {
    await new Promise((res) => setTimeout(res, 800));
    const users = getUsersFromStorage();
    const exists = users.find((u) => u.email === email);
    if (exists) {
      return rejectWithValue("An account with this email already exists.");
    }
    const newUser = { id: Date.now().toString(), name, email, password };
    saveUsersToStorage([...users, newUser]);
    const { password: _, ...safeUser } = newUser;
    return safeUser;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,          // Current logged-in user object
    isLoading: false,    // Loading state for async operations
    error: null,         // Error message from failed operations
    isLoggedIn: false,   // Boolean flag for auth status
  },
  reducers: {
    /**
     * Logs out the current user and clears auth state.
     */
    logoutUser: (state) => {
      state.user = null;
      state.isLoggedIn = false;
      state.error = null;
      toast.success("Logged out successfully!");
    },
    /**
     * Clears any existing error messages.
     */
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login lifecycle handlers
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isLoggedIn = true;
        toast.success(`Welcome back, ${action.payload.name}!`);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      // Signup lifecycle handlers
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isLoggedIn = true;
        toast.success(`Account created! Welcome, ${action.payload.name}!`);
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      });
  },
});

export const { logoutUser, clearError } = authSlice.actions;

// Selector functions for useSelector()
export const selectUser = (state) => state.auth.user;
export const selectIsLoggedIn = (state) => state.auth.isLoggedIn;
export const selectAuthLoading = (state) => state.auth.isLoading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
