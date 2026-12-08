"use client";

import React, { useState, useEffect } from 'react';
import { IMaskInput } from 'react-imask';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';

const currencyOptions = [
  { value: 'rub', text: 'РУБ - Российские рубли', bold: 'РУБ' },
  { value: 'usd,eur', text: 'USD/EUR - Валюта', bold: 'USD/EUR' },
];

const BudgetDropdown = ({ onClose }) => {
  const { filters, setFilter } = useToursFilterStore();

  // Локальный state для формы
  const [minBudget, setMinBudget] = useState(String(filters?.budget?.min));
  const [maxBudget, setMaxBudget] = useState(String(filters?.budget?.max));
  const [selectedCurrency, setSelectedCurrency] = useState(String(filters?.budget?.currency));

  const handleCurrencyChange = (value) => {
    setSelectedCurrency(value);
  };

  const handleSubmit = () => {
    // Очищаем от пробелов и преобразуем в числа
    const min = minBudget.replace(/\s/g, '') || null;
    const max = maxBudget.replace(/\s/g, '') || null;

    setFilter('budget', {
      min: min ? Number(min) : null,
      max: max ? Number(max) : null,
      currency: selectedCurrency,
    });
  };

  useEffect(()=>{
    console.log('min: ', minBudget);
    console.log('max ', maxBudget);
  }, [minBudget, maxBudget])

  return (
    <>
      <h3 className="filter__item--dropdown-title">Бюджет</h3>

      {/* Минимальный бюджет */}
      <div className="filter__item--dropdown-input-wrapper">
        <h4 className="filter__item--dropdown-input-title">Минимальный бюджет</h4>
        <IMaskInput
          mask={Number}
          thousandsSeparator=" "
          value={minBudget}
          onAccept={(value) => setMinBudget(value)}
          className="filter__item--dropdown-input"
          placeholder="0"
        />
      </div>

      {/* Максимальный бюджет */}
      <div className="filter__item--dropdown-input-wrapper">
        <h4 className="filter__item--dropdown-input-title">Максимальный бюджет</h4>
        <IMaskInput
          mask={Number}
          thousandsSeparator=" "
          value={maxBudget}
          onAccept={(value) => setMaxBudget(value)}
          className="filter__item--dropdown-input"
          placeholder="0"
        />
      </div>

      {/* Валюта */}
      <div className="filter__item--dropdown-list">
        {currencyOptions.map((option) => (
          <label key={option.value} className="filter__item--dropdown-list-el option">
            <input
              type="radio"
              name="budgetCurrency"
              value={option.value}
              className="option__radio"
              checked={selectedCurrency === option.value}
              onChange={() => handleCurrencyChange(option.value)}
            />
            <span className="option__text">
              {option.bold ? (
                <>
                  <span className="option__text-bold">{option.bold}</span> -{' '}
                  {option.text.split(' - ')[1]}
                </>
              ) : (
                option.text
              )}
            </span>
          </label>
        ))}
      </div>

      <button className="filter__item--dropdown-submit-button" onClick={handleSubmit}>
        Выбрать
      </button>
    </>
  );
};

export default BudgetDropdown;