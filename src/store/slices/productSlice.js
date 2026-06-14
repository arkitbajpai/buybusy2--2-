/**
 * productSlice.js
 * Manages product listing state with filtering and search capabilities.
 * Uses createEntityAdapter for normalized state and createSelector for memoization.
 */

import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";

// Sample product data (simulates an API response)
const SAMPLE_PRODUCTS = [
  { id: "1", title: "Wireless Noise-Cancelling Headphones", price: 299, category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80", rating: 4.5, reviews: 1240 },
  { id: "2", title: "Premium Running Shoes", price: 120, category: "Sports", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80", rating: 4.7, reviews: 890 },
  { id: "3", title: "Minimalist Leather Watch", price: 185, category: "Fashion", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80", rating: 4.3, reviews: 560 },
  { id: "4", title: "Ergonomic Office Chair", price: 450, category: "Furniture", image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&q=80", rating: 4.6, reviews: 320 },
  { id: "5", title: "Stainless Steel Water Bottle", price: 35, category: "Sports", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80", rating: 4.8, reviews: 2100 },
  { id: "6", title: "Mechanical Keyboard", price: 160, category: "Electronics", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80", rating: 4.4, reviews: 745 },
  { id: "7", title: "Yoga Mat Premium", price: 68, category: "Sports", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80", rating: 4.6, reviews: 430 },
  { id: "8", title: "Ceramic Coffee Mug Set", price: 42, category: "Kitchen", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400&q=80", rating: 4.2, reviews: 310 },
  { id: "9", title: "Portable Bluetooth Speaker", price: 79, category: "Electronics", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&q=80", rating: 4.3, reviews: 980 },
  { id: "10", title: "Linen Throw Blanket", price: 55, category: "Furniture", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80", rating: 4.7, reviews: 215 },
  { id: "11", title: "Smart Fitness Tracker", price: 95, category: "Electronics", image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400&q=80", rating: 4.1, reviews: 1560 },
  { id: "12", title: "Leather Crossbody Bag", price: 145, category: "Fashion", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80", rating: 4.5, reviews: 490 },
  { id: "13", title: "Cast Iron Skillet", price: 75, category: "Kitchen", image: "https://images.unsplash.com/photo-1585515656674-7b4d59bd3e50?w=400&q=80", rating: 4.9, reviews: 870 },
  { id: "14", title: "Silk Pillowcase", price: 48, category: "Furniture", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80", rating: 4.4, reviews: 340 },
  { id: "15", title: "Wireless Charging Pad", price: 29, category: "Electronics", image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&q=80", rating: 4.2, reviews: 620 },
  { id: "16", title: "Trail Running Backpack", price: 89, category: "Sports", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80", rating: 4.6, reviews: 280 },
];

/**
 * createEntityAdapter provides normalized state structure:
 * { ids: [...], entities: { id: product } }
 * This enables O(1) lookups and efficient updates.
 */
const productsAdapter = createEntityAdapter();

const initialState = productsAdapter.getInitialState({
  isLoading: false,
  error: null,
  searchTerm: "",           // Current search query
  selectedCategory: "All",  // Active category filter
  priceRange: [0, 500],     // Min/max price filter
  categories: ["All"],      // Available categories list
});

/**
 * Async thunk to fetch products from the "API".
 * In a real app, this would call fetch() with an actual endpoint.
 */
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      // Simulate network delay
      await new Promise((res) => setTimeout(res, 1000));
      return SAMPLE_PRODUCTS;
    } catch (err) {
      return rejectWithValue("Failed to load products. Please try again.");
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    /**
     * Updates the current search term for filtering.
     */
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    /**
     * Sets the active product category filter.
     */
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    /**
     * Updates the active price range filter [min, max].
     */
    setPriceRange: (state, action) => {
      state.priceRange = action.payload;
    },
    /**
     * Resets all filters to their default values.
     */
    clearFilters: (state) => {
      state.searchTerm = "";
      state.selectedCategory = "All";
      state.priceRange = [0, 500];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        // Populate normalized entity state
        productsAdapter.setAll(state, action.payload);
        // Extract unique categories from product data
        const cats = [...new Set(action.payload.map((p) => p.category))].sort();
        state.categories = ["All", ...cats];
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setSearchTerm, setCategory, setPriceRange, clearFilters } =
  productSlice.actions;

// Base selectors
const { selectAll: selectAllProducts } = productsAdapter.getSelectors(
  (state) => state.products
);
export const selectProductsLoading = (state) => state.products.isLoading;
export const selectProductsError = (state) => state.products.error;
export const selectSearchTerm = (state) => state.products.searchTerm;
export const selectSelectedCategory = (state) => state.products.selectedCategory;
export const selectPriceRange = (state) => state.products.priceRange;
export const selectCategories = (state) => state.products.categories;

/**
 * Memoized selector using createSelector().
 * Applies search, category, and price filters simultaneously.
 * Only recomputes when input selectors return new values.
 */
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectSearchTerm, selectSelectedCategory, selectPriceRange],
  (products, searchTerm, category, priceRange) => {
    return products.filter((product) => {
      // Apply search filter (case-insensitive)
      const matchesSearch =
        !searchTerm ||
        product.title.toLowerCase().includes(searchTerm.toLowerCase());

      // Apply category filter
      const matchesCategory =
        category === "All" || product.category === category;

      // Apply price range filter
      const matchesPrice =
        product.price >= priceRange[0] && product.price <= priceRange[1];

      return matchesSearch && matchesCategory && matchesPrice;
    });
  }
);

export default productSlice.reducer;
