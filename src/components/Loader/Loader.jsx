/**
 * Loader.jsx
 * Reusable full-page loading spinner displayed during async operations.
 */

import React from "react";
import styles from "./Loader.module.css";

function Loader({ message = "Loading..." }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.spinner}></div>
      <p className={styles.message}>{message}</p>
    </div>
  );
}

export default Loader;
