/**
 * ProductCard.jsx
 * Displays an individual product with add-to-cart functionality.
 * Uses memoized selector to check cart status without re-rendering on other state changes.
 */
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, selectIsInCart } from "../../store/slices/cartSlice";
import styles from "./ProductCard.module.css";

const StarRating = ({ rating }) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);
  return (
    <div className={styles.stars}>
      {stars.map((s) => (
        <svg key={s} width="12" height="12" viewBox="0 0 24 24"
          fill={s <= Math.round(rating) ? "var(--accent)" : "none"}
          stroke={s <= Math.round(rating) ? "var(--accent)" : "var(--text-muted)"}
          strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
      <span className={styles.ratingNum}>{rating}</span>
    </div>
  );
};

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  // Memoized selector: only re-renders this card if THIS product's cart status changes
  const isInCart = useSelector(selectIsInCart(product.id));

  const handleAddToCart = () => {
    if (!isInCart) dispatch(addToCart(product));
  };

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <img src={product.image} alt={product.title} className={styles.image} loading="lazy" />
        <span className={styles.category}>{product.category}</span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{product.title}</h3>
        <StarRating rating={product.rating} />
        <span className={styles.reviews}>({product.reviews.toLocaleString()} reviews)</span>
        <div className={styles.footer}>
          <span className={styles.price}>${product.price}</span>
          <button
            className={`${styles.addBtn} ${isInCart ? styles.inCart : ""}`}
            onClick={handleAddToCart}
            disabled={isInCart}
            aria-label={isInCart ? "Already in cart" : `Add ${product.title} to cart`}
          >
            {isInCart ? (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Added</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add to Cart</>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
