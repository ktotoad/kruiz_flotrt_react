"use client";

import React from "react";
import styles from "./TourFilterToast.module.css";

/**
 * Тост ошибок тур-фильтра: правый нижний угол, стиль как у cookie-баннера.
 */
export function TourFilterToast({ open, messages, title = "Исправьте параметры поиска" }) {
  const list = Array.isArray(messages) ? messages.filter(Boolean) : [];
  const visible = open && list.length > 0;

  return (
    <div
      className={`${styles.toast} ${visible ? styles.visible : ""}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {visible ? (
        <>
          <p className={styles.title}>{title}</p>
          <ul className={styles.list}>
            {list.map((text, i) => (
              <li key={`${i}-${text.slice(0, 24)}`} className={styles.item}>
                {text}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export default TourFilterToast;
