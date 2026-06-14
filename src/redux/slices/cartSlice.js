/**
 * cartSlice.js
 * Manages the shopping cart state.
 * Uses createAsyncThunk for async cart operations (add, remove, update quantity).
 * Cart is persisted in localStorage keyed by user email.
 */

import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Retrieves the cart for a given user email from localStorage */
const loadCartFromStorage = (email) => {
  const data = localStorage.getItem(`buybusy_cart_${email}`);
  return data ? JSON.parse(data) : [];
};

/** Persists the cart for a given user email to localStorage */
const saveCartToStorage = (email, cartItems) => {
  localStorage.setItem(`buybusy_cart_${email}`, JSON.stringify(cartItems));
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * loadCartThunk
 * Loads the user's cart from localStorage on app mount / login.
 */
export const loadCartThunk = createAsyncThunk(
  "cart/loadCart",
  async (email, { rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 100));
      return loadCartFromStorage(email);
    } catch {
      return rejectWithValue("Failed to load cart.");
    }
  }
);

/**
 * addToCartThunk
 * Adds a product to the cart. If already present, increments quantity.
 */
export const addToCartThunk = createAsyncThunk(
  "cart/addToCart",
  async ({ product, userEmail }, { getState, rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 200));
      const currentItems = getState().cart.items;
      const existing = currentItems.find((item) => item.id === product.id);
      let updatedItems;
      if (existing) {
        updatedItems = currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [...currentItems, { ...product, quantity: 1 }];
      }
      saveCartToStorage(userEmail, updatedItems);
      return updatedItems;
    } catch {
      return rejectWithValue("Failed to add item to cart.");
    }
  }
);

/**
 * removeFromCartThunk
 * Removes a product entirely from the cart.
 */
export const removeFromCartThunk = createAsyncThunk(
  "cart/removeFromCart",
  async ({ productId, userEmail }, { getState, rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 150));
      const currentItems = getState().cart.items;
      const updatedItems = currentItems.filter((item) => item.id !== productId);
      saveCartToStorage(userEmail, updatedItems);
      return updatedItems;
    } catch {
      return rejectWithValue("Failed to remove item from cart.");
    }
  }
);

/**
 * updateQuantityThunk
 * Updates the quantity of a cart item. Removes item if quantity reaches 0.
 */
export const updateQuantityThunk = createAsyncThunk(
  "cart/updateQuantity",
  async ({ productId, delta, userEmail }, { getState, rejectWithValue }) => {
    try {
      const currentItems = getState().cart.items;
      const updatedItems = currentItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      saveCartToStorage(userEmail, updatedItems);
      return updatedItems;
    } catch {
      return rejectWithValue("Failed to update quantity.");
    }
  }
);

/**
 * clearCartThunk
 * Empties the cart (called after placing an order).
 */
export const clearCartThunk = createAsyncThunk(
  "cart/clearCart",
  async (userEmail, { rejectWithValue }) => {
    try {
      saveCartToStorage(userEmail, []);
      return [];
    } catch {
      return rejectWithValue("Failed to clear cart.");
    }
  }
);

// ─── Initial State ─────────────────────────────────────────────────────────────

const initialState = {
  items: [],
  isLoading: false,
  error: null,
};

// ─── Slice ─────────────────────────────────────────────────────────────────────

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /** Resets cart state on logout */
    resetCart(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Helper to handle all fulfilled cases (they all return updatedItems)
    const handleFulfilled = (state, action) => {
      state.isLoading = false;
      state.items = action.payload;
      state.error = null;
    };
    const handlePending = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const handleRejected = (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      toast.error(action.payload);
    };

    builder
      .addCase(loadCartThunk.pending, handlePending)
      .addCase(loadCartThunk.fulfilled, handleFulfilled)
      .addCase(loadCartThunk.rejected, handleRejected)

      .addCase(addToCartThunk.pending, handlePending)
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        handleFulfilled(state, action);
        toast.success("Added to cart!");
      })
      .addCase(addToCartThunk.rejected, handleRejected)

      .addCase(removeFromCartThunk.pending, handlePending)
      .addCase(removeFromCartThunk.fulfilled, (state, action) => {
        handleFulfilled(state, action);
        toast.info("Item removed from cart.");
      })
      .addCase(removeFromCartThunk.rejected, handleRejected)

      .addCase(updateQuantityThunk.pending, handlePending)
      .addCase(updateQuantityThunk.fulfilled, handleFulfilled)
      .addCase(updateQuantityThunk.rejected, handleRejected)

      .addCase(clearCartThunk.pending, handlePending)
      .addCase(clearCartThunk.fulfilled, handleFulfilled)
      .addCase(clearCartThunk.rejected, handleRejected);
  },
});

export const { resetCart } = cartSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCartItems = (state) => state.cart.items;
export const selectCartLoading = (state) => state.cart.isLoading;

/**
 * selectCartTotal – memoized selector computing total price of all cart items
 */
export const selectCartTotal = createSelector(
  [selectCartItems],
  (items) =>
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

/**
 * selectCartCount – memoized selector for total quantity of items in cart
 */
export const selectCartCount = createSelector(
  [selectCartItems],
  (items) => items.reduce((sum, item) => sum + item.quantity, 0)
);

export default cartSlice.reducer;
