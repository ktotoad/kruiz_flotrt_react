"use client";

// src/widgets/tour-filter/ui/PriceDropdown.jsx
import React, { useState } from 'react';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';
import styles from './PriceDropdown.module.css';

// Форматирует число как "13 000"
const formatNumber = (value) => {
  if (!value && value !== 0) return '';
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

// Убирает всё, кроме цифр
const parseNumber = (str) => {
  return str.replace(/\D/g, '');
};

const PriceDropdown = () => {
  const { filters, setFilter } = useToursFilterStore();

  // Извлекаем и форматируем текущие значения
  const currentMin = formatNumber(filters.budget?.min || '');
  const currentMax = formatNumber(filters.budget?.max || '');

  const [min, setMin] = useState(currentMin);
  const [max, setMax] = useState(currentMax);

  const handleMinChange = (e) => {
    const raw = e.target.value;
    const cleaned = parseNumber(raw);
    const formatted = formatNumber(cleaned);
    setMin(formatted);
  };

  const handleMaxChange = (e) => {
    const raw = e.target.value;
    const cleaned = parseNumber(raw);
    const formatted = formatNumber(cleaned);
    setMax(formatted);
  };

  const handleApply = () => {
    const minVal = min ? Number(parseNumber(min)) : null;
    const maxVal = max ? Number(parseNumber(max)) : null;

    setFilter('budget', {
      min: minVal,
      max: maxVal,
      currency: 'rub',
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.inputRow}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>От</label>
          <input
            type="text" // ← меняем на text!
            value={min}
            onChange={handleMinChange}
            className={styles.input}
            placeholder="0"
            inputMode="numeric" // для мобильных клавиатур
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>До</label>
          <input
            type="text"
            value={max}
            onChange={handleMaxChange}
            className={styles.input}
            placeholder="100 000"
            inputMode="numeric"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleApply}
        className={styles.applyButton}
      >
        Готово
      </button>
    </div>
  );
};

export default PriceDropdown;