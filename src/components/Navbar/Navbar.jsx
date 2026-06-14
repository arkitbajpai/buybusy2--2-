/**
 * Navbar.jsx
 * Top navigation bar with search, cart badge, and auth controls.
 */
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser, selectUser, selectIsLoggedIn } from "../../store/slices/authSlice";
import { setSearchTerm, selectSearchTerm } from "../../store/slices/productSlice";
import { selectCartCount } from "../../store/slices/cartSlice";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const cartCount = useSelector(selectCartCount);
  const searchTerm = useSelector(selectSearchTerm);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = location.pathname === "/";

  const handleSearch = (e) => dispatch(setSearchTerm(e.target.value));

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
    setMenuOpen(false);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoAccent}>Buy</span>Busy
        </Link>
        {isHome && (
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className={styles.searchInput} type="text" placeholder="Search products..." value={searchTerm} onChange={handleSearch} aria-label="Search products"/>
            {searchTerm && <button className={styles.clearSearch} onClick={() => dispatch(setSearchTerm(""))}>✕</button>}
          </div>
        )}
        <div className={styles.actions}>
          {isLoggedIn ? (
            <>
              <Link to="/cart" className={styles.cartBtn} aria-label="Shopping cart">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
              </Link>
              <Link to="/orders" className={styles.navLink}>Orders</Link>
              <div className={styles.userMenu}>
                <button className={styles.avatarBtn} onClick={() => setMenuOpen(!menuOpen)}>
                  <span className={styles.avatarInitial}>{user?.name?.[0]?.toUpperCase()}</span>
                  <span className={styles.userName}>{user?.name?.split(" ")[0]}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                {menuOpen && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropdownUser}><strong>{user?.name}</strong><span>{user?.email}</span></div>
                    <button className={styles.dropdownLogout} onClick={handleLogout}>Sign Out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.loginBtn}>Sign In</Link>
              <Link to="/signup" className={styles.signupBtn}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
