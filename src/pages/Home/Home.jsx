/**
 * Home.jsx
 * Main product listing page with sidebar filters and search.
 * Dispatches fetchProducts on mount via useEffect.
 * Uses memoized selectFilteredProducts to efficiently compute visible products.
 */
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, selectFilteredProducts, selectProductsLoading, selectProductsError, selectSearchTerm, selectSelectedCategory } from "../../store/slices/productSlice";
import ProductCard from "../../components/ProductCard/ProductCard";
import Sidebar from "../../components/Sidebar/Sidebar";
import styles from "./Home.module.css";

const SkeletonCard = () => (
  <div className={styles.skeleton}>
    <div className={`${styles.skelImg} skeleton`} />
    <div className={styles.skelBody}>
      <div className={`${styles.skelLine} ${styles.skelLong} skeleton`} />
      <div className={`${styles.skelLine} ${styles.skelShort} skeleton`} />
      <div className={`${styles.skelLine} ${styles.skelMed} skeleton`} />
    </div>
  </div>
);

const Home = () => {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const isLoading = useSelector(selectProductsLoading);
  const error = useSelector(selectProductsError);
  const searchTerm = useSelector(selectSearchTerm);
  const category = useSelector(selectSelectedCategory);

  // Fetch products on component mount
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const getHeading = () => {
    if (searchTerm) return `Results for "${searchTerm}"`;
    if (category !== "All") return category;
    return "All Products";
  };

  return (
    <div className={`${styles.page} page-enter`}>
      <div className={styles.layout}>
        <div className={styles.sidebarPanel}>
          <Sidebar />
        </div>
        <main className={styles.main}>
          <div className={styles.header}>
            <h1 className={styles.heading}>{getHeading()}</h1>
            <span className={styles.count}>
              {isLoading ? "Loading..." : `${products.length} product${products.length !== 1 ? "s" : ""}`}
            </span>
          </div>

          {error && (
            <div className={styles.error}>
              <p>{error}</p>
              <button onClick={() => dispatch(fetchProducts())}>Try Again</button>
            </div>
          )}

          <div className={styles.grid}>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : products.length > 0
              ? products.map((product) => <ProductCard key={product.id} product={product} />)
              : (
                <div className={styles.empty}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <h3>No products found</h3>
                  <p>Try adjusting your search or filters.</p>
                </div>
              )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Home;
