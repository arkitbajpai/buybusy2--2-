/**
 * Login.jsx
 * User login page. Dispatches the loginUser async thunk.
 * Redirects to home on successful login via useSelector + useEffect.
 */
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearError, selectAuthLoading, selectAuthError, selectIsLoggedIn } from "../../store/slices/authSlice";
import styles from "./Login.module.css";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn) navigate("/");
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    return () => { dispatch(clearError()); };
  }, [dispatch]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser(form));
  };

  const fillDemo = () => setForm({ email: "demo@buybusy.com", password: "demo123" });

  return (
    <div className={`${styles.page} page-enter`}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandAccent}>Buy</span>Busy
        </div>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to continue shopping</p>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className={styles.input}
              placeholder="you@example.com" value={form.email} onChange={handleChange} required autoComplete="email"/>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">Password</label>
            <div className={styles.pwWrap}>
              <input id="password" name="password" type={showPw ? "text" : "password"}
                className={styles.input} placeholder="••••••••"
                value={form.password} onChange={handleChange} required autoComplete="current-password"/>
              <button type="button" className={styles.showPw} onClick={() => setShowPw(!showPw)}>
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? <span className={styles.spinner}/> : "Sign In"}
          </button>
        </form>

        <button className={styles.demoBtn} onClick={fillDemo} type="button">
          Fill demo credentials
        </button>

        <p className={styles.switchLink}>
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
