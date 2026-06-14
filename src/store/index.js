/**
 * store/index.js
 * Configures the centralized Redux store with redux-persist for state persistence.
 * Combines all slices: auth, products, cart.
 */

import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";
import storage from "redux-persist/lib/storage"; // Uses localStorage
import { combineReducers } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import productReducer from "./slices/productSlice";
import cartReducer from "./slices/cartSlice";

/**
 * Persistence configuration.
 * Persists auth and cart state across browser sessions.
 * Products are excluded since they are fetched fresh on each app mount.
 */
const persistConfig = {
  key: "buybusy_root",
  version: 1,
  storage,
  whitelist: ["auth", "cart"], // Only persist auth and cart
};

const rootReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  cart: cartReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

/**
 * Central Redux store.
 * Middleware config ignores redux-persist action types to avoid serialization warnings.
 */
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== "production",
});

export const persistor = persistStore(store);
