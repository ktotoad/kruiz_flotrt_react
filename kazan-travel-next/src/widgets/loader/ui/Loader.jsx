"use client";

import React from "react";
import styles from "./Loader.module.css";

/**
 * @param {"page" | "section" | "inline" | "screen"} [variant="page"]
 *   page — блок ~80dvh (контент страницы)
 *   section — компактный блок под сетку/список
 *   inline — без лишних отступов контейнера (колонка сайдбара, дропдауны)
 *   screen — полноэкранное центрирование (логин и т.п.)
 */
const Loader = ({ variant = "page", className = "" }) => {
  const rootClass =
    variant === "section"
      ? `${styles.loader__section} container`
      : variant === "inline"
        ? styles.loader__inline
        : variant === "screen"
          ? `${styles.loader__screen} container`
          : `${styles.loader__wrapper} container`;

  return (
    <div className={`${rootClass} ${className}`.trim()}>
      <span className={styles.spinner} role="status" aria-label="Загрузка" />
    </div>
  );
};

/**
 * Только индикатор — для фильтров, кнопок категорий, дропдаунов.
 * @param {"sm" | "md" | "lg"} [size="md"]
 */
export function Spinner({ size = "md", className = "" }) {
  const sizeClass =
    size === "sm" ? styles.spinner_sm : size === "lg" ? styles.spinner_lg : "";
  return (
    <span
      className={`${styles.spinner} ${sizeClass} ${className}`.trim()}
      role="status"
      aria-label="Загрузка"
    />
  );
}

export default Loader;
