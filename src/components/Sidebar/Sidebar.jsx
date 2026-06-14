/**
 * Sidebar.jsx
 * Filter panel for the homepage product listing.
 * Dispatches category and price range filter actions to the Redux store.
 * Filters are applied simultaneously with search via the memoized selectFilteredProducts selector.
 */
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setCategory, setPriceRange, clearFilters,
  selectSelectedCategory, selectPriceRange, selectCategories,
  selectSearchTerm
} from "../../store/slices/productSlice";
import styles from "./Sidebar.module.css";

const PRICE_PRESETS = [
  { label: "Under $50", range: [0, 50] },
  { label: "$50–$100", range: [50, 100] },
  { label: "$100–$200", range: [100, 200] },
  { label: "Over $200", range: [200, 500] },
];

const Sidebar = () => {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const selectedCategory = useSelector(selectSelectedCategory);
  const priceRange = useSelector(selectPriceRange);
  const searchTerm = useSelector(selectSearchTerm);

  const hasActiveFilters = selectedCategory !== "All" || priceRange[0] !== 0 || priceRange[1] !== 500 || searchTerm;

  const isPricePresetActive = (range) =>
    priceRange[0] === range[0] && priceRange[1] === range[1];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Filters</h2>
        {hasActiveFilters && (
          <button className={styles.clearBtn} onClick={() => dispatch(clearFilters())}>
            Clear all
          </button>
        )}
      </div>

      {/* Category Filter */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Category</h3>
        <ul className={styles.categoryList}>
          {categories.map((cat) => (
            <li key={cat}>
              <button
                className={`${styles.catBtn} ${selectedCategory === cat ? styles.catActive : ""}`}
                onClick={() => dispatch(setCategory(cat))}
              >
                {cat}
                {selectedCategory === cat && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Price Filter */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Price Range</h3>
        <div className={styles.pricePresets}>
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              className={`${styles.presetBtn} ${isPricePresetActive(preset.range) ? styles.presetActive : ""}`}
              onClick={() => dispatch(setPriceRange(preset.range))}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className={styles.rangeWrap}>
          <div className={styles.rangeDisplay}>
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
          <input
            type="range" min="0" max="500" step="10"
            value={priceRange[1]}
            className={styles.rangeInput}
            onChange={(e) => dispatch(setPriceRange([priceRange[0], Number(e.target.value)]))}
            aria-label="Maximum price"
          />
        </div>
      </section>
    </aside>
  );
};

export default Sidebar;
