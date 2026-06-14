/**
 * cartSlice.js
 * Manages the shopping cart state.
 * Uses async thunks for add/remove/update operations to simulate API calls.
 */

import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

/**
 * Async thunk to add a product to the cart.
 * Simulates an API call with a short delay.
 */
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async (product, { getState, rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 300));
      const { cart } = getState();
      const existingItem = cart.items.find((item) => item.id === product.id);
      if (existingItem) {
        return rejectWithValue("Item is already in your cart.");
      }
      return { ...product, quantity: 1 };
    } catch (err) {
      return rejectWithValue("Failed to add item to cart.");
    }
  }
);

/**
 * Async thunk to remove a product from the cart.
 */
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (productId, { rejectWithValue }) => {
    try {
      await new Promise((res) => setTimeout(res, 200));
      return productId;
    } catch (err) {
      return rejectWithValue("Failed to remove item from cart.");
    }
  }
);

/**
 * Async thunk to update the quantity of an item in the cart.
 */
export const updateCartQuantity = createAsyncThunk(
  "cart/updateCartQuantity",
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      if (quantity < 1) return rejectWithValue("Quantity must be at least 1.");
      await new Promise((res) => setTimeout(res, 200));
      return { productId, quantity };
    } catch (err) {
      return rejectWithValue("Failed to update quantity.");
    }
  }
);

/**
 * Async thunk to place the order (checkout).
 * Moves cart items to orders and clears the cart.
 */
export const placeOrder = createAsyncThunk(
  "cart/placeOrder",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { cart, auth } = getState();
      if (cart.items.length === 0) {
        return rejectWithValue("Your cart is empty.");
      }
      await new Promise((res) => setTimeout(res, 1000));
      const order = {
        id: `ORD-${Date.now()}`,
        userId: auth.user?.id,
        items: cart.items,
        total: cart.totalAmount,
        date: new Date().toLocaleDateString("en-US", {
          year: "numeric", month: "long", day: "numeric"
        }),
        status: "Confirmed",
      };
      return order;
    } catch (err) {
      return rejectWithValue("Failed to place order. Please try again.");
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],            // Array of cart item objects
    orders: [],           // Array of placed orders
    totalAmount: 0,       // Total cart value
    totalItems: 0,        // Total item count
    isLoading: false,     // Loading state for async ops
    error: null,          // Error from failed operations
  },
  reducers: {
    /**
     * Clears all items from the cart (used after order placement).
     */
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalItems = 0;
    },
  },
  extraReducers: (builder) => {
    // Add to cart handlers
    builder
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items.push(action.payload);
        state.totalItems += 1;
        state.totalAmount = calcTotal(state.items);
        toast.success("Added to cart!");
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false;
        toast.error(action.payload);
      })
      // Remove from cart handlers
      .addCase(removeFromCart.fulfilled, (state, action) => {
        const removed = state.items.find((i) => i.id === action.payload);
        if (removed) state.totalItems -= removed.quantity;
        state.items = state.items.filter((i) => i.id !== action.payload);
        state.totalAmount = calcTotal(state.items);
        toast.success("Removed from cart.");
      })
      // Update quantity handlers
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        const { productId, quantity } = action.payload;
        const item = state.items.find((i) => i.id === productId);
        if (item) {
          state.totalItems += quantity - item.quantity;
          item.quantity = quantity;
          state.totalAmount = calcTotal(state.items);
        }
      })
      // Place order handlers
      .addCase(placeOrder.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders.unshift(action.payload); // Add to front of orders list
        state.items = [];
        state.totalAmount = 0;
        state.totalItems = 0;
        toast.success("🎉 Order placed successfully!");
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isLoading = false;
        toast.error(action.payload);
      });
  },
});

/**
 * Helper: Recalculates total cart amount from items array.
 */
const calcTotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const { clearCart } = cartSlice.actions;

// Selector functions
export const selectCartItems = (state) => state.cart.items;
export const selectCartOrders = (state) => state.cart.orders;
export const selectCartTotal = (state) => state.cart.totalAmount;
export const selectCartCount = (state) => state.cart.totalItems;
export const selectCartLoading = (state) => state.cart.isLoading;

/**
 * Memoized selector to check if a product is already in the cart.
 * Used by ProductCard to show "In Cart" state.
 */
export const selectIsInCart = (productId) =>
  createSelector(
    [selectCartItems],
    (items) => items.some((item) => item.id === productId)
  );

export default cartSlice.reducer;
