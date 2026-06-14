/**
 * Orders.jsx
 * Displays the user's placed orders retrieved from the Redux store.
 */
import React from "react";
import { useSelector } from "react-redux";
import { selectCartOrders } from "../../store/slices/cartSlice";
import { selectIsLoggedIn } from "../../store/slices/authSlice";
import { Link } from "react-router-dom";
import styles from "./Orders.module.css";

const Orders = () => {
  const orders = useSelector(selectCartOrders);
  const isLoggedIn = useSelector(selectIsLoggedIn);

  if (!isLoggedIn) {
    return (
      <div className={`${styles.page} page-enter`}>
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          <h2>Please sign in</h2>
          <p>You need to be logged in to view your orders.</p>
          <Link to="/login" className={styles.shopBtn}>Sign In</Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={`${styles.page} page-enter`}>
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          <h2>No orders yet</h2>
          <p>Once you place an order, it will appear here.</p>
          <Link to="/" className={styles.shopBtn}>Start Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.page} page-enter`}>
      <div className={styles.container}>
        <h1 className={styles.title}>My Orders <span className={styles.count}>{orders.length}</span></h1>
        <div className={styles.list}>
          {orders.map((order) => (
            <div key={order.id} className={styles.order}>
              <div className={styles.orderHeader}>
                <div>
                  <span className={styles.orderId}>{order.id}</span>
                  <span className={styles.orderDate}>{order.date}</span>
                </div>
                <div className={styles.orderRight}>
                  <span className={styles.status}>{order.status}</span>
                  <span className={styles.orderTotal}>${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div className={styles.orderItems}>
                {order.items.map((item) => (
                  <div key={item.id} className={styles.orderItem}>
                    <img src={item.image} alt={item.title} className={styles.orderItemImg}/>
                    <div className={styles.orderItemInfo}>
                      <span className={styles.orderItemTitle}>{item.title}</span>
                      <span className={styles.orderItemMeta}>Qty: {item.quantity} · ${item.price} each</span>
                    </div>
                    <span className={styles.orderItemTotal}>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;
