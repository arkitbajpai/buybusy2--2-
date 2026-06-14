/**
 * productSlice.js
 * Manages the product catalog state.
 * Uses createEntityAdapter for normalized state and createSelector for memoized selectors.
 * Fetches products from the FakeStore API via createAsyncThunk.
 */

import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";

// ─── Entity Adapter ────────────────────────────────────────────────────────────
// Provides a normalized state structure: { ids: [], entities: {} }

const productsAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.title.localeCompare(b.title),
});

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * fetchProductsThunk
 * Fetches all products from the FakeStore API.
 */
export const fetchProductsThunk = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("https://fakestoreapi.com/products");
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      return data;
    } catch (err) {
      return rejectWithValue("Failed to load products. Please try again.");
    }
  }
);

// ─── Initial State ─────────────────────────────────────────────────────────────

const initialState = productsAdapter.getInitialState({
  isLoading: false,
  error: null,
  searchTerm: "",
  selectedCategory: "All",
  maxPrice: 1000,
  categories: [],
});

// ─── Slice ─────────────────────────────────────────────────────────────────────

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    /**
     * setSearchTerm – updates the search filter string
     */
    setSearchTerm(state, action) {
      state.searchTerm = action.payload;
    },
    /**
     * setSelectedCategory – updates the active category filter
     */
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload;
    },
    /**
     * setMaxPrice – updates the price ceiling filter
     */
    setMaxPrice(state, action) {
      state.maxPrice = action.payload;
    },
    /**
     * resetFilters – resets all filters to defaults
     */
    resetFilters(state) {
      state.searchTerm = "";
      state.selectedCategory = "All";
      state.maxPrice = 1000;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProductsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        productsAdapter.setAll(state, action.payload);
        // Extract unique categories from fetched products
        const cats = [
          ...new Set(action.payload.map((p) => p.category)),
        ].sort();
        state.categories = ["All", ...cats];
        // Set initial maxPrice to the highest product price
        const highestPrice = Math.max(...action.payload.map((p) => p.price));
        state.maxPrice = Math.ceil(highestPrice);
      })
      .addCase(fetchProductsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setSearchTerm,
  setSelectedCategory,
  setMaxPrice,
  resetFilters,
} = productSlice.actions;

// ─── Base Selectors ────────────────────────────────────────────────────────────

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
} = productsAdapter.getSelectors((state) => state.products);

export const selectProductsLoading = (state) => state.products.isLoading;
export const selectProductsError = (state) => state.products.error;
export const selectSearchTerm = (state) => state.products.searchTerm;
export const selectSelectedCategory = (state) => state.products.selectedCategory;
export const selectMaxPrice = (state) => state.products.maxPrice;
export const selectCategories = (state) => state.products.categories;

// ─── Memoized Selector (createSelector) ───────────────────────────────────────

/**
 * selectFilteredProducts
 * A memoized selector that applies search term, category, and max price
 * filters simultaneously. Only recomputes when one of the inputs changes.
 */
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectSearchTerm, selectSelectedCategory, selectMaxPrice],
  (products, searchTerm, selectedCategory, maxPrice) => {
    return products.filter((product) => {
      const matchesSearch = product.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesPrice = product.price <= maxPrice;

      return matchesSearch && matchesCategory && matchesPrice;
    });
  }
);

export default productSlice.reducer;
