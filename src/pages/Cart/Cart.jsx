/**
 * Cart.jsx
 * Shopping cart page. Displays cart items with quantity controls.
 * Dispatches removeFromCart, updateCartQuantity, and placeOrder thunks.
 */
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCartItems, selectCartTotal, selectCartLoading, removeFromCart, updateCartQuantity, placeOrder } from "../../store/slices/cartSlice";
import { selectIsLoggedIn } from "../../store/slices/authSlice";
import { Link } from "react-router-dom";
import styles from "./Cart.module.css";

const CartItem = ({ item }) => {
  const dispatch = useDispatch();
  return (
    <div className={styles.item}>
      <img src={item.image} alt={item.title} className={styles.itemImg}/>
      <div className={styles.itemInfo}>
        <h3 className={styles.itemTitle}>{item.title}</h3>
        <span className={styles.itemCat}>{item.category}</span>
        <span className={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</span>
      </div>
      <div className={styles.itemControls}>
        <div className={styles.qtyWrap}>
          <button className={styles.qtyBtn} onClick={() => dispatch(updateCartQuantity({ productId: item.id, quantity: item.quantity - 1 }))} disabled={item.quantity <= 1}>−</button>
          <span className={styles.qty}>{item.quantity}</span>
          <button className={styles.qtyBtn} onClick={() => dispatch(updateCartQuantity({ productId: item.id, quantity: item.quantity + 1 }))}>+</button>
        </div>
        <button className={styles.removeBtn} onClick={() => dispatch(removeFromCart(item.id))} aria-label="Remove item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    </div>
  );
};

const Cart = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const isLoading = useSelector(selectCartLoading);
  const isLoggedIn = useSelector(selectIsLoggedIn);

  if (!isLoggedIn) {
    return (
      <div className={`${styles.page} page-enter`}>
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <h2>Please sign in</h2>
          <p>You need to be logged in to view your cart.</p>
          <Link to="/login" className={styles.shopBtn}>Sign In</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`${styles.page} page-enter`}>
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/" className={styles.shopBtn}>Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.page} page-enter`}>
      <div className={styles.container}>
        <h1 className={styles.title}>Shopping Cart <span className={styles.count}>{items.length} items</span></h1>
        <div className={styles.layout}>
          <div className={styles.itemsList}>
            {items.map((item) => <CartItem key={item.id} item={item}/>)}
          </div>
          <div className={styles.summary}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>
            <div className={styles.summaryRow}>
              <span>Subtotal</span><span>${total.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span><span className={styles.free}>Free</span>
            </div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
            <button className={styles.orderBtn} onClick={() => dispatch(placeOrder())} disabled={isLoading}>
              {isLoading ? <span className={styles.spinner}/> : "Place Order"}
            </button>
            <Link to="/" className={styles.continueBtn}>Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
