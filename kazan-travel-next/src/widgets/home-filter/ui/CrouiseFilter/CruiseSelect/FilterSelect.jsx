"use client";

// src/shared/ui/filter-select/FilterSelect.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useClickOutside } from '@/shared/ui/hooks/useClickOutside';
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import './FilterSelect.css';

const FilterSelect = ({
  label,               // начальный текст
  selectedText,        // текущий выбранный текст
  children,            // dropdown
  className = 'filter__item filter__item--select',
  dropdownClassName = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
const dropdownRef = useRef(null);
  const { filters, setFilter } = useToursFilterStore();

  useEffect(() => {
    setIsOpen(false);
  }, [filters]);

  useEffect(() => {
  if (!isOpen) return;

  const trigger = triggerRef.current;
  const dropdown = dropdownRef.current;

  if (!trigger || !dropdown) return;

  const rect = trigger.getBoundingClientRect();

  dropdown.style.top = rect.bottom + 10 + "px";
  dropdown.style.left = 16 + "px";
  dropdown.style.width = 92 + 'dvw' ;

}, [isOpen]);

  useClickOutside(wrapperRef, () => setIsOpen(false));
  const toggle = () => setIsOpen((prev) => !prev);

  return (
    <>
    <div ref={wrapperRef} className={`${className} relative filter--select`}>
      {/* Триггер */}
      <button
      ref={triggerRef}
        className="filter__item-trigger"
        onClick={toggle}
        type="button"
        aria-expanded={isOpen}
      >
        <span className="filter__item-label">
          {selectedText || label}
        </span>
        <svg
          className={`filter__item-svg ${isOpen ? 'rotated' : ''}`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M16.6004 7.45825L11.1671 12.8916C10.5254 13.5333 9.47539 13.5333 8.83372 12.8916L3.40039 7.45825"
            stroke="#212A33"
            strokeWidth="1.5"
          />
        </svg>
      </button>

      {/* Дропдаун */}
      
    </div>
    <div ref={dropdownRef} className={`filter__item--dropdown ${isOpen ? 'open' : ''} ${dropdownClassName}`}>
        {children}
      </div>
    </>
    
  );
};

export default FilterSelect;