/**
 * Signup.jsx
 * New user registration page. Dispatches signupUser async thunk.
 */
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signupUser, clearError, selectAuthLoading, selectAuthError, selectIsLoggedIn } from "../../store/slices/authSlice";
import styles from "../Login/Login.module.css";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  useEffect(() => { if (isLoggedIn) navigate("/"); }, [isLoggedIn, navigate]);
  useEffect(() => { return () => { dispatch(clearError()); }; }, [dispatch]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(signupUser(form));
  };

  return (
    <div className={`${styles.page} page-enter`}>
      <div className={styles.card}>
        <div className={styles.brand}><span className={styles.brandAccent}>Buy</span>Busy</div>
        <h1 className={styles.title}>Create account</h1>
        <p className={styles.subtitle}>Start your shopping journey</p>
        {error && <div className={styles.errorBanner}>{error}</div>}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="name">Full Name</label>
            <input id="name" name="name" type="text" className={styles.input}
              placeholder="Jane Doe" value={form.name} onChange={handleChange} required/>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className={styles.input}
              placeholder="you@example.com" value={form.email} onChange={handleChange} required/>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className={styles.input}
              placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required minLength={6}/>
          </div>
          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? <span className={styles.spinner}/> : "Create Account"}
          </button>
        </form>
        <p className={styles.switchLink}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
