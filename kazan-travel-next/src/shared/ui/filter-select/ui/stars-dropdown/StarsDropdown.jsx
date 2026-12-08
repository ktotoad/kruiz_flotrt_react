"use client";

// src/widgets/tour-filter/ui/StarsDropdown.jsx
import React from 'react';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';
import styles from './StarsDropdown.module.css';

const starsOptions = [
  { value: '5', label: '5*' },
  { value: '4', label: '4*' },
  { value: '3', label: '3*' },
  { value: '2', label: '2*' },
  { value: '1', label: '1*' },
];

const StarsDropdown = () => {
  const { filters, setFilter } = useToursFilterStore();

  const currentHotelClass = String(filters.hotelClass || '');

  const handleSelect = (value) => {
    setFilter('hotelClass', value);
  };

  return (
    <div className={styles.list}>
      {starsOptions.map((opt) => {
        const isActive = currentHotelClass === opt.value;

        return (
          <button
            key={opt.value}
            type="button"
            className={`${styles.option} ${isActive ? styles.active : ''}`}
            onClick={() => handleSelect(opt.value)}
          >
            <span className={styles.text}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default StarsDropdown;