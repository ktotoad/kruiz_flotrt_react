"use client";

import React, { useState, useRef, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { useClickOutside } from "@/shared/ui/hooks/useClickOutside";
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import styles from "./FilterNights.module.css";

const FilterNights = ({
  valueFrom = null,
  valueTo = null,
  onChange,
  hasError = false,
  className = "filter__param",
  label = "Ночей",
  dropdownTitle = "НОЧЕЙ ОТ",
  min = 1,
  max = 28,
  defaultFrom = 7,
  defaultTo = 14,
  home = false,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [isOpen, setIsOpen] = useState(false);
  const [hover, setHover] = useState(null);

  const wrapperRef = useRef(null);
  useClickOutside(wrapperRef, () => setIsOpen(false));

  const nights = Array.from({ length: max - min + 1 }, (_, i) => i + min);

  useEffect(() => {
    if (
      valueFrom === null &&
      valueTo === null &&
      defaultFrom != null &&
      defaultTo != null &&
      typeof onChange === "function"
    ) {
      onChange(defaultFrom, defaultTo);
    }
  }, [valueFrom, valueTo, defaultFrom, defaultTo, onChange]);

  const updateRange = (from, to) => {
    if (typeof onChange === "function") {
      onChange(from, to);
    }
  };

  const handleClick = (n) => {
    if (valueFrom === null || valueTo !== null) {
      // Первый выбор → from
      updateRange(n, null);
      setHover(null);
    } else if (valueFrom !== null && valueTo === null) {
      // Второй выбор → to
      if (n < valueFrom) {
        updateRange(n, valueFrom);
      } else {
        updateRange(valueFrom, n);
      }
      setIsOpen(false);
    }
  };

  const isSelected = (n) => valueFrom === n || valueTo === n;

  const isInRange = (n) => {
    if (valueFrom === null) return false;
    const minVal = Math.min(valueFrom, hover ?? valueTo ?? valueFrom);
    const maxVal = Math.max(valueFrom, hover ?? valueTo ?? valueFrom);
    return n >= minVal && n <= maxVal;
  };

  const displayText =
    valueFrom !== null && valueTo !== null
      ? `${valueFrom} – ${valueTo} ночей`
      : valueFrom !== null
      ? `${valueFrom} – ...`
      : "Ночей";

  return (
    <div
      ref={wrapperRef}
      className={`${className} ${styles.nights}`}
      onClick={() => setIsOpen(!isOpen)}
      style={hasError ? { border: "1px solid red" } : {}}
    >
      <span className={styles.nights__label}>{label}</span>
      <span className={styles.nights__value} style={{ cursor: "pointer" }}>
        {displayText}
      </span>
    {isMobile ? (
        <MobileDropdown
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title={dropdownTitle}
        >
          <div className={styles.grid}>
          {nights.map((n) => (
            <button
              key={n}
              type="button"
              className={`${styles.cell} ${isSelected(n) ? styles.selected : ""} ${
                isInRange(n) ? styles.inRange : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                handleClick(n);
              }}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(null)}
            >
              {n}
            </button>
          ))}
        </div>
        </MobileDropdown>
      ) : (
        <div
        className={`${styles.dropdown} ${home ? styles.home : ""} ${isOpen ? styles.open : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={styles.title}>{dropdownTitle}</h3>
        <div className={styles.grid}>
          {nights.map((n) => (
            <button
              key={n}
              type="button"
              className={`${styles.cell} ${isSelected(n) ? styles.selected : ""} ${
                isInRange(n) ? styles.inRange : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                handleClick(n);
              }}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(null)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      )}
    </div>
  );
};

export default FilterNights;
