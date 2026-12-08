"use client";

import React from 'react';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';
import styles from './SortDropdown.module.css';

const sortOptions = [
  { value: 'popularity', text: 'По популярности' },
  { value: 'price_asc', text: 'Дешевле' },
  { value: 'price_desc', text: 'Дороже' },
  { value: 'rating_desc', text: 'По рейтингу' },
];

const SortDropdown = () => {
  const { filters, setFilter } = useToursFilterStore();
  const currentValue = filters.sort?.value || 'popularity';

  const handleSelect = (value, text) => {
    setFilter('sort', { value, text });
  };

  return (
    <div className={styles.list}>
      {sortOptions.map((opt) => {
        // Показываем стрелку только для пунктов с ценой
        const isPriceAsc = opt.value === 'price_asc';
        const isPriceDesc = opt.value === 'price_desc';
        const isActive = currentValue === opt.value;

        return (
          <button
            key={opt.value}
            type="button"
            className={`${styles.option} ${isActive ? styles.active : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(opt.value, opt.text);
            }}
          >
            <span className={styles.text}>{opt.text}</span>

            {(isPriceAsc || isPriceDesc) && (
              <svg
                className={styles.arrow}
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill={isActive ? 'currentColor' : 'black'}
              >
                {isPriceAsc ? (
                  // Стрелка вверх (по возрастанию)
                  <path d="M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z" />
                ) : (
                  // Стрелка вниз (по убыванию)
                  <path d="M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z" />
                )}
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default SortDropdown;