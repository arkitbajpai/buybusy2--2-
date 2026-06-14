/**
 * orderSlice.js
 * Manages the user's placed orders.
 * Uses createAsyncThunk to simulate placing an order asynchronously.
 * Orders are persisted in localStorage keyed by user email.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { clearCartThunk } from "./cartSlice";

// ─── Helpers ───────────────────────────────────────────────────────────────────

const loadOrdersFromStorage = (email) => {
  const data = localStorage.getItem(`buybusy_orders_${email}`);
  return data ? JSON.parse(data) : [];
};

const saveOrdersToStorage = (email, orders) => {
  localStorage.setItem(`buybusy_orders_${email}`, JSON.stringify(orders));
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * loadOrdersThunk
 * Loads the user's order history from localStorage.
 */
export const loadOrdersThunk = createAsyncThunk(
  "orders/loadOrders",
  async (email, { rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 100));
      return loadOrdersFromStorage(email);
    } catch {
      return rejectWithValue("Failed to load orders.");
    }
  }
);

/**
 * placeOrderThunk
 * Creates a new order from current cart items and clears the cart.
 */
export const placeOrderThunk = createAsyncThunk(
  "orders/placeOrder",
  async ({ cartItems, total, userEmail }, { dispatch, rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 700)); // simulate processing

      const newOrder = {
        id: Date.now(),
        date: new Date().toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        items: cartItems,
        total: total.toFixed(2),
      };

      const existingOrders = loadOrdersFromStorage(userEmail);
      const updatedOrders = [newOrder, ...existingOrders];
      saveOrdersToStorage(userEmail, updatedOrders);

      // Clear the cart after placing order
      await dispatch(clearCartThunk(userEmail));

      return updatedOrders;
    } catch {
      return rejectWithValue("Failed to place order. Please try again.");
    }
  }
);

// ─── Initial State ─────────────────────────────────────────────────────────────

const initialState = {
  orders: [],
  isLoading: false,
  error: null,
};

// ─── Slice ─────────────────────────────────────────────────────────────────────

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    /** Resets orders state on logout */
    resetOrders(state) {
      state.orders = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadOrdersThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadOrdersThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
      })
      .addCase(loadOrdersThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(placeOrderThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(placeOrderThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
        toast.success("Order placed successfully! 🎉");
      })
      .addCase(placeOrderThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      });
  },
});

export const { resetOrders } = orderSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectOrders = (state) => state.orders.orders;
export const selectOrdersLoading = (state) => state.orders.isLoading;

export default orderSlice.reducer;
