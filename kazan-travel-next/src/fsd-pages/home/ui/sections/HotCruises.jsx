"use client";

import React, { useRef } from "react";
import { HotCruisesSlider } from "@/widgets/hot-cruises-swiper";
import styles from "./HotCruises.module.css";

const ArrowIcon = ({ direction = "right" }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={direction === "left" ? { transform: "rotate(180deg)" } : undefined}
  >
    <path
      d="M7.4248 16.6L12.8581 11.1667C13.4998 10.525 13.4998 9.47499 12.8581 8.83333L7.4248 3.39999"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const HotCruises = () => {
  const sliderRef = useRef(null);

  return (
    <section className={`page__hot-cruises ${styles.section}`}>
      <div className="container">
        <div className={styles.header}>
          <h2 className="news__title title">Лучшие речные и морские круизы</h2>
          <div className={styles.nav}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => sliderRef.current?.slidePrev()}
              aria-label="Предыдущие круизы"
            >
              <ArrowIcon direction="left" />
            </button>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.navBtnPrimary}`}
              onClick={() => sliderRef.current?.slideNext()}
              aria-label="Следующие круизы"
            >
              <ArrowIcon direction="right" />
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <HotCruisesSlider ref={sliderRef} />
        </div>
      </div>
    </section>
  );
};

export default HotCruises;
