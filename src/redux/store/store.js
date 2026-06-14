/**
 * store.js
 * Centralized Redux store configuration using Redux Toolkit.
 * Combines authSlice and productSlice reducers.
 * Uses redux-persist to persist state across sessions.
 */

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slices/authSlice";
import productReducer from "../slices/productSlice";
import cartReducer from "../slices/cartSlice";
import orderReducer from "../slices/orderSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
});

export default store;
