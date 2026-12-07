import React from "react";
import styles from './Loader.module.css'

const Loader = () => {
  return (
    <div className={`${styles.loader__wrapper} container`}>
      <span className={styles.spinner}></span>
    </div>
  );
};

export default Loader;
