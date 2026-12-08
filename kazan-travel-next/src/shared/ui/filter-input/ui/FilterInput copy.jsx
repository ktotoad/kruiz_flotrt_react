"use client";

import React, { useState, useRef, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { useClickOutside } from "@/shared/ui/hooks/useClickOutside";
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
  ...rest
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value?.label || "");
  const [translateY, setTranslateY] = useState(
    isMobile ? window.innerHeight : 0,
  );
  const [startY, setStartY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);

  const previousValueRef = useRef(value?.label || "");
  const selectedOnOpenRef = useRef(value);

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const sheetRef = useRef(null);
  const grabberRef = useRef(null);

  // Закрытие
  const handleCloseDropdown = () => {
    if (isSameSelection(selectedOnOpenRef.current, value)) {
      setSearchTerm(previousValueRef.current);
    }

    if (isMobile) {
      setIsClosing(true);
      setTranslateY(sheetHeight || window.innerHeight);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    console.log("isOpen : ", isOpen);
  }, [isOpen, setIsOpen]);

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

  // Измеряем высоту
  useEffect(() => {
    if (isOpen && isMobile && sheetRef.current) {
      setSheetHeight(sheetRef.current.offsetHeight);
    }
  }, [isOpen, isMobile]);

  // Плавное появление при открытии
  useEffect(() => {
    if (isOpen && isMobile) {
      requestAnimationFrame(() => setTranslateY(0));
    }
  }, [isOpen, isMobile]);

  // Завершение анимации закрытия
  useEffect(() => {
    if (!isClosing) return;
    const timer = setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
      setTranslateY(isMobile ? window.innerHeight : 0);
    }, 400);
    return () => clearTimeout(timer);
  }, [isClosing]);

  // === СВАЙП — ТОЛЬКО НА GRABBER ===
  useEffect(() => {
    if (!isOpen || !isMobile) return;

    const grabber = grabberRef.current;
    if (!grabber) return;

    const onTouchStart = (e) => {
      if (isClosing) return;
      e.stopPropagation();
      e.preventDefault();
      setIsDragging(true);
      setStartY(e.touches[0].clientY);
    };

    const onTouchMove = (e) => {
      if (!isDragging || isClosing) return;
      e.stopPropagation();
      e.preventDefault();
      const currentY = e.touches[0].clientY;
      const delta = currentY - startY;
      setTranslateY(Math.max(delta, 0));
    };

    const onTouchEnd = () => {
      if (!isDragging || isClosing) return;
      setIsDragging(false);

      if (translateY > 120) {
        setIsClosing(true);
        setTranslateY(sheetHeight || window.innerHeight);
      } else {
        setTranslateY(0);
      }
    };

    grabber.addEventListener("touchstart", onTouchStart, { passive: false });
    grabber.addEventListener("touchmove", onTouchMove, { passive: false });
    grabber.addEventListener("touchend", onTouchEnd);

    return () => {
      grabber.removeEventListener("touchstart", onTouchStart);
      grabber.removeEventListener("touchmove", onTouchMove);
      grabber.removeEventListener("touchend", onTouchEnd);
    };
  }, [
    isOpen,
    isMobile,
    isDragging,
    startY,
    translateY,
    sheetHeight,
    isClosing,
  ]);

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
    isMobile ? setTranslateY(window.innerHeight) : "";
    setIsClosing(false);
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
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[9998] transition-opacity duration-300"
          onClick={handleCloseDropdown}
          style={{ opacity: isClosing ? 0 : 1 }}
        />
      )}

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
            >
              ×
            </button>
          )}
        </div>

        {/* Bottom Sheet */}
        <div
          ref={sheetRef}
          className={`
            ${styles.dropdown} 
            ${isOpen ? styles.open : ""} 
            ${isMobile ? "fixed bottom-0 left-0 right-0 z-[9999] rounded-t-3xl bg-white shadow-2xl flex flex-col" : ""}
          `}
          style={
            isMobile && isOpen
              ? {
                  transform: `translateY(${translateY}px)`,
                  height: "80dvh",
                  transition:
                    isDragging || isClosing
                      ? "none"
                      : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease-out",
                  opacity: isClosing ? 0 : 1,
                  willChange: "transform, opacity",
                }
              : {}
          }
          onClick={(e) => e.stopPropagation()}
        >
          {/* Grabber — ТОЛЬКО ЗДЕСЬ touch-события */}
          {isMobile && isOpen && (
            <div
              ref={grabberRef}
              className="w-full h-10 flex-shrink-0 flex items-center justify-center bg-white z-10 touch-none select-none"
              style={{ touchAction: "none" }}
            >
              <div
                className="w-12 h-1.5 bg-gray-400 rounded-full cursor-grab active:cursor-grabbing"
                onTouchStart={(e) => {
                  if (isClosing) return;
                  e.stopPropagation();
                  e.preventDefault();
                  setIsDragging(true);
                  setStartY(e.touches[0].clientY);
                }}
                onTouchMove={(e) => {
                  if (!isDragging || isClosing) return;
                  e.stopPropagation();
                  e.preventDefault();
                  const currentY = e.touches[0].clientY;
                  const delta = currentY - startY;
                  setTranslateY(Math.max(delta, 0));
                }}
                onTouchEnd={(e) => {
                  if (isClosing) return;
                  e.stopPropagation();
                  setIsDragging(false);
                  if (translateY > 120) {
                    setIsClosing(true);
                    setTranslateY(sheetHeight || window.innerHeight);
                  } else {
                    setTranslateY(0);
                  }
                }}
              />
            </div>
          )}

          {isMobile && isOpen && (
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
          )}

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
      </div>
    </>
  );
};

export default FilterInput;
