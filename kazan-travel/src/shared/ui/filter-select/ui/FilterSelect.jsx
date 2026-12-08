// src/shared/ui/filter-select/FilterSelect.jsx
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useClickOutside } from '@/shared/ui/hooks/useClickOutside';
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import './FilterSelect.css';   // или './FilterSelect.module.css' если перейдёте

const FilterSelect = ({
  label,
  selectedText,
  children,
  className = 'filter__item filter__item--select',
  dropdownClassName = '',
  closeOnStoreChange = true,
  openDirection = 'down',
  labelClassName = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);

  const { filters } = useToursFilterStore();
  const clickOutsideRefs = useMemo(() => [wrapperRef, dropdownRef], []);

  // Закрываем при изменении фильтров (как было)
  useEffect(() => {
    if (closeOnStoreChange) setIsOpen(false);
  }, [closeOnStoreChange, filters]);

  // ==================== ДИНАМИЧЕСКОЕ ПОЗИЦИОНИРОВАНИЕ ====================
  const updatePosition = useCallback(() => {
    if (!isOpen || !triggerRef.current || !dropdownRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const el = dropdownRef.current;
    el.style.position = 'fixed';
    const dropdownHeight = el.getBoundingClientRect().height || el.scrollHeight || 0;
    const downTop = rect.bottom + 6;
    const upTop = rect.top - dropdownHeight - 15;
    el.style.top = `${openDirection === 'up' && upTop >= 8 ? upTop : downTop}px`;
    el.style.left = `${rect.left - 15}px`;
    el.style.minWidth = `${Math.max(rect.width, 200)}px`;
    el.style.zIndex = '90001';
  }, [isOpen, openDirection]);

  // Первичное позиционирование + слушатели скролла/ресайза
  useLayoutEffect(() => {
    if (!isOpen) return;

    updatePosition(); // сразу перед paint

    const handleScroll = () => updatePosition();
    const handleResize = () => updatePosition();

    window.addEventListener('scroll', handleScroll, true);   // capture — ловим все скроллы
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, updatePosition]);

  const handleClose = useCallback(() => setIsOpen(false), []);
  useClickOutside(clickOutsideRefs, handleClose);

  const toggle = () => setIsOpen((prev) => !prev);

  const dropdownContent = (
    <div
      ref={dropdownRef}
      className={`filter__item--dropdown ${isOpen ? 'open' : ''} ${dropdownClassName}`}
    >
      {children}
    </div>
  );

  return (
    <>
      {isOpen && createPortal(
        <button
          type="button"
          className="filter__item--overlay"
          aria-label="Закрыть выпадающий список"
          onClick={handleClose}
        />,
        document.body
      )}
      <div ref={wrapperRef} className={`${className} relative filter--select`}>
        <button
          ref={triggerRef}
          className="filter__item-trigger"
          onClick={toggle}
          type="button"
          aria-expanded={isOpen}
        >
          <span className={`filter__item-label ${labelClassName}`}>{selectedText || label}</span>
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
      </div>

      {isOpen && createPortal(dropdownContent, document.body)}
    </>
  );
};

export default FilterSelect;