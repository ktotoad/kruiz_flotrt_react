"use client";

// src/widgets/tours-filter/ui/FilterTourists.jsx
import React, { useState, useRef } from "react";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import { useMediaQuery } from "react-responsive";
import { useClickOutside } from "@/shared/ui/hooks/useClickOutside";
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import FilterSelect from "@/shared/ui/filter-select";
import styles from "./FilterTourists.module.css";

const FilterTourists = ({
  hasError = false,
  className = "filter__param",
  home = false,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { filters, setFilter } = useToursFilterStore();
  const adults = filters.adults || 2;
  const children = filters.children || [];

  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const selectRef = useRef(null);
  useClickOutside([wrapperRef, selectRef], () => {
    setIsOpen(false);
  });

  const handleAdultsChange = (value) => {
    setFilter("adults", value);
  };

  const addChild = (age) => {
    if (children.length < 3) {
      setFilter("children", [...children, Number(age)]);
    }
  };

  const removeChild = (index) => {
    setFilter(
      "children",
      children.filter((_, i) => i !== index),
    );
  };

  const displayText =
    children.length > 0
      ? `${adults} взр + ${children.length} ${
          children.length === 1 ? "реб" : "дет"
        }`
      : `${adults} взрослых`;

  return (
    <div
      ref={wrapperRef}
      className={`${className} ${styles.tourists}`}
      onClick={() => setIsOpen(!isOpen)}
      style={hasError ? { border: "1px solid red" } : {}}
    >
      <span className={styles.tourists__label}>Туристы</span>
      <span className={styles.tourists__value} style={{ cursor: "pointer" }}>
        {displayText}
      </span>

      {isMobile ? (
        <MobileDropdown isOpen={isOpen} onClose={() => setIsOpen(false)}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Взрослые</h3>
            <div className={styles.radioGroup}>
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <label key={num} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="adults"
                    value={num}
                    checked={adults === num}
                    onChange={() => handleAdultsChange(num)}
                    className={styles.radioInput}
                  />
                  <span
                    className={`${styles.radioBtn} ${
                      adults === num ? styles.radioBtnActive : ""
                    }`}
                  >
                    {num}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Дети */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Дети</h3>

            {/* Уже добавленные дети */}
            <div className={styles.childrenList}>
              {children.map((age, index) => (
                <div key={index} className={styles.childItem}>
                  <span>
                    {age > 0 ? age : "до 1 года"}{" "}
                    {age === 1
                      ? "год"
                      : age <= 4 && age > 1
                        ? "года"
                        : age > 4 && "лет"}
                  </span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeChild(index)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {/* Добавление ребёнка через наш FilterSelect */}
            {children.length < 3 && (
              <div className={styles.addChild}>
                <FilterSelect
                  label="Добавить ребёнка"
                  selectedText="Добавить ребёнка"
                  dropdownClassName={styles.childDropdown}
                  className={styles.select}
                >
                  <div className={styles.childOptions} ref={selectRef}>
                    {Array.from({ length: 18 }, (_, i) => (
                      <label key={i} className={styles.childOption}>
                        <input
                          type="radio"
                          name="childAge"
                          value={i}
                          className={styles.radioInput}
                          onChange={(e) => {
                            if (e.target.checked) {
                              addChild(i);
                            }
                          }}
                        />
                        <span className={styles.childText}>
                          {i === 0
                            ? "до 1 года"
                            : i === 1
                              ? "1 год"
                              : i <= 4
                                ? `${i} года`
                                : `${i} лет`}
                        </span>
                      </label>
                    ))}
                  </div>
                </FilterSelect>
              </div>
            )}
          </div>
        </MobileDropdown>
      ) : (
        <div
          className={`${styles.dropdown} ${home ? styles.home : ""} ${isOpen ? styles.open : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Взрослые */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Взрослые</h3>
            <div className={styles.radioGroup}>
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <label key={num} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="adults"
                    value={num}
                    checked={adults === num}
                    onChange={() => handleAdultsChange(num)}
                    className={styles.radioInput}
                  />
                  <span
                    className={`${styles.radioBtn} ${
                      adults === num ? styles.radioBtnActive : ""
                    }`}
                  >
                    {num}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Дети */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Дети</h3>

            {/* Уже добавленные дети */}
            <div className={styles.childrenList}>
              {children.map((age, index) => (
                <div key={index} className={styles.childItem}>
                  <span>
                    {age > 0 ? age : "до 1 года"}{" "}
                    {age === 1
                      ? "год"
                      : age <= 4 && age > 1
                        ? "года"
                        : age > 4 && "лет"}
                  </span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeChild(index)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            {/* Добавление ребёнка через наш FilterSelect */}
            {children.length < 3 && (
              <div className={styles.addChild}>
                <FilterSelect
                  label="Добавить ребёнка"
                  selectedText="Добавить ребёнка"
                  dropdownClassName={styles.childDropdown}
                  className={styles.select}
                >
                  <div className={styles.childOptions} ref={selectRef}>
                    {Array.from({ length: 18 }, (_, i) => (
                      <label key={i} className={styles.childOption}>
                        <input
                          type="radio"
                          name="childAge"
                          value={i}
                          className={styles.radioInput}
                          onChange={(e) => {
                            if (e.target.checked) {
                              addChild(i);
                            }
                          }}
                        />
                        <span className={styles.childText}>
                          {i === 0
                            ? "до 1 года"
                            : i === 1
                              ? "1 год"
                              : i <= 4
                                ? `${i} года`
                                : `${i} лет`}
                        </span>
                      </label>
                    ))}
                  </div>
                </FilterSelect>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterTourists;
