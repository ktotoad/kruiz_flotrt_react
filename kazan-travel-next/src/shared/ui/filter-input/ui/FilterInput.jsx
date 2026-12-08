"use client";

import React, { useState, useRef, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { useClickOutside } from "@/shared/ui/hooks/useClickOutside";
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import styles from "./FilterInput.module.css";

const FilterInput = ({
  label,
  options = [],
  value = null,
  onChange,
  initialValue,
  placeholder = "Введите значение",
  disabled = false,
  hasError = false,
  className = "filter__param",
  dropdownTitle,
  noResultsText = "Ничего не найдено",
  renderOptionSuffix,
  isOptionEqual = (a, b) => a?.value === b?.value,
  name,
  autoComplete = "off",
  isHome = false,
  ...rest
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value?.label || "");

  const previousValueRef = useRef(value?.label || "");
  const selectedOnOpenRef = useRef(value);

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);


  // Закрытие
  const handleCloseDropdown = () => {
    if (isSameSelection(selectedOnOpenRef.current, value)) {
      setSearchTerm(previousValueRef.current);
    }
    setIsOpen(false);
  };


  useClickOutside(wrapperRef, () => {
    if (isMobile) return;
    handleCloseDropdown();
  });

  // Дефолт
  useEffect(() => {
    if (initialValue && value === null) onChange?.(initialValue);
  }, []);

  // Синхронизация searchTerm
  useEffect(() => {
    setSearchTerm(value?.label || "");
    previousValueRef.current = value?.label || "";
  }, [value?.label]);

  // Фильтрация
  const filteredOptions =
    searchTerm === "" || searchTerm === value?.label
      ? options
      : options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase()),
      );

  const isSameSelection = (a, b) => {
    if (typeof isOptionEqual === "function") return isOptionEqual(a, b);
    return a?.value === b?.value;
  };

  const handleSelect = (val, lbl) => {
    onChange?.({ value: val, label: lbl });
    setSearchTerm(lbl);
    previousValueRef.current = lbl;
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.(null);
    setSearchTerm("");
    if (inputRef.current) inputRef.current.focus();
  };

  const handleInputClick = () => {
    if (disabled) return;
    previousValueRef.current = searchTerm;
    selectedOnOpenRef.current = value;
    setIsOpen(true);

    if (inputRef.current && !isMobile) inputRef.current.select();
  };

  const handleInputChange = (e) => {
    if (disabled) return;
    const newValue = e.target.value;
    setSearchTerm(newValue);
    setIsOpen(true);
    if (newValue === "") {
      onChange?.(null);
      previousValueRef.current = "";
    }
  };

  const radioName =
    name || `filter-input-${label?.replace(/\s/g, "-") || "default"}`;

  return (
    <>
      <div
        ref={wrapperRef}
        className={`${styles.wrapper} ${className} ${disabled ? styles.disabled : ""}`}
        onClick={handleInputClick}
        style={hasError ? { border: "1px solid red" } : {}}
        {...rest}
      >
        <span className={styles.label}>{label}</span>
        <div className={styles.head}>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            placeholder={placeholder}
            value={searchTerm}
            onChange={handleInputChange}
            onClick={handleInputClick}
            onFocus={handleInputClick}
            disabled={disabled}
            autoComplete="off"
            readOnly={isMobile}
          />
          {value && (
            <button
              type="button"
              className={styles.removeBtn}
              onClick={handleClear}
              aria-label="Очистить"
              title="Очистить"
              tabIndex={-1}
            >

              <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16">
                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
              </svg>
            </button>
          )}
        </div>

        {/* Bottom Sheet */}
        {/* Внизу, вместо старого <div ref={sheetRef} ...> */}
        {isMobile ? (
          <MobileDropdown
            isOpen={isOpen}
            onClose={handleCloseDropdown}
            title={dropdownTitle}
            header={
              <div className={styles.inputMobileWrapper}>
                <input
                  type="text"
                  className={styles.inputMobile}
                  placeholder="Поиск.."
                  value={searchTerm}
                  onChange={handleInputChange}
                  onFocus={(e) => e.target.select()}
                  autoComplete="off"
                  inputMode="search"
                />
              </div>
            }
          >
            <div className={styles.list}>
              {filteredOptions.length > 0 && dropdownTitle && (
                <h3 className={styles.list__title}>{dropdownTitle}</h3>
              )}
              {filteredOptions.map((opt) => (
                <label
                  key={opt.value}
                  className="filter__item--dropdown-list-el option block py-4 border-b border-gray-100 last:border-b-0 active:bg-gray-50"
                  onClick={() => handleSelect(opt.value, opt.label)}
                >
                  <input
                    type="radio"
                    name={radioName}
                    value={opt.value}
                    className="option__radio hidden"
                    checked={isSameSelection(value, opt)}
                    onChange={() => handleSelect(opt.value, opt.label)}
                  />
                  <span className="option__text block text-[17px] font-medium text-[#212A33]">
                    {opt.label}
                    {renderOptionSuffix && renderOptionSuffix(opt)}
                  </span>
                </label>
              ))}
              {filteredOptions.length === 0 && (
                <p className={styles.noResults}>{noResultsText}</p>
              )}
            </div>
          </MobileDropdown>
        ) : (
          <div
            className={`
                      ${styles.dropdown} 
                      ${isOpen ? styles.open : ""} 
                      ${isHome ? styles.home : ''}
                    `}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.list}>
              {filteredOptions.length > 0 && dropdownTitle && (
                <h3 className={styles.list__title}>{dropdownTitle}</h3>
              )}
              {filteredOptions.map((opt) => (
                <label
                  key={opt.value}
                  className="filter__item--dropdown-list-el option block py-4 border-b border-gray-100 last:border-b-0 active:bg-gray-50"
                  onClick={() => handleSelect(opt.value, opt.label)}
                >
                  <input
                    type="radio"
                    name={radioName}
                    value={opt.value}
                    className="option__radio hidden"
                    checked={isSameSelection(value, opt)}
                    onChange={() => handleSelect(opt.value, opt.label)}
                  />
                  <span className="option__text block text-[17px] font-medium text-[#212A33]">
                    {opt.label}
                    {renderOptionSuffix && renderOptionSuffix(opt)}
                  </span>
                </label>
              ))}
              {filteredOptions.length === 0 && (
                <p className={styles.noResults}>{noResultsText}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FilterInput;
