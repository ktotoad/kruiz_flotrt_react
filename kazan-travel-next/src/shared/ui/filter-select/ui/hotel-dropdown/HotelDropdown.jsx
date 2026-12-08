"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useToursFilterStore } from '@/widgets/tour-filter/model/store';
import { useHotelTypes } from '@/shared/api/hooks/useTourvisor';
import Loader from '@/widgets/loader';

/** Состояние чекбоксов из persist → формат локального state */
function hotelTypeToLocalSelection(hotelType) {
  if (!hotelType || !Array.isArray(hotelType)) return ['any'];
  const specifics = hotelType.filter((v) => String(v) !== 'any');
  if (specifics.length === 0) return ['any'];
  return specifics.map((v) => String(v));
}

const HotelDropdown = ({ onClose }) => {
  const { setFilter, filters } = useToursFilterStore();
  const countryId = filters.destinationCountry?.value;
  
  // Получаем типы отелей только если выбрана страна
  const { data: hotelTypesData, isLoading } = useHotelTypes(countryId, !!countryId);

  // Преобразуем данные из API в формат для компонента
  const hotelTypeOptions = useMemo(() => {
    const options = [{ value: 'any', label: 'Любой', defaultChecked: true }];
    const usedValues = new Set(['any']);
    
    if (!hotelTypesData || !countryId) return options;
    
    const hotelTypes = Array.isArray(hotelTypesData)
      ? hotelTypesData
      : (hotelTypesData.data || hotelTypesData.hotelTypes || []);
    
    Array.isArray(hotelTypes) ? hotelTypes.forEach((item, idx) => {
      const baseValue =
        item?.id ??
        item?.hotelTypeId ??
        item?.value ??
        item?.code ??
        null;

      const baseLabel = item?.name || item?.label || item?.title || String(baseValue ?? idx);

      // Важно: value используется и как key, и в state selected — он должен быть строкой и уникальным
      let value = baseValue != null ? String(baseValue) : `name:${String(baseLabel)}`;
      if (usedValues.has(value)) value = `${value}:${idx}`;
      usedValues.add(value);

      options.push({
        value,
        label: baseLabel,
      });
    }) : ''
    
    return options;
  }, [hotelTypesData, countryId]);

  const storedSelection = useMemo(
    () => hotelTypeToLocalSelection(filters.hotelType),
    [filters.hotelType],
  );

  const [selected, setSelected] = useState(storedSelection);

  useEffect(() => {
    setSelected(storedSelection);
  }, [storedSelection]);

  const handleCheckboxChange = (value) => {
    if (value === 'any') {
      setSelected(['any']);
    } else {
      let newSelected = selected.filter(v => v !== 'any'); 
      if (newSelected.includes(value)) {
        newSelected = newSelected.filter(v => v !== value);
      } else {
        newSelected.push(value);
      }
      // Если ничего не выбрано — возвращаем "any"
      setSelected(newSelected.length === 0 ? ['any'] : newSelected);
    }
  };

  const handleSubmit = () => {
    const finalValue = selected.includes('any') ? ['any'] : selected;
    setFilter('hotelType', finalValue);
  };

  if (isLoading) {
    return (
      <>
        <h3 className="filter__item--dropdown-title">Тип отеля / тура</h3>
        <div className="filter__checkbox-group">
          <Loader variant="inline" />
        </div>
      </>
    );
  }

  if (!countryId) {
    return (
      <>
        <h3 className="filter__item--dropdown-title">Тип отеля / тура</h3>
        <div className="filter__checkbox-group">
          <p>Сначала выберите страну</p>
        </div>
      </>
    );
  }

  return (
    <>
      <h3 className="filter__item--dropdown-title">Тип отеля / тура</h3>
      <div className="filter__checkbox-group">
        {hotelTypeOptions.map((option) => (
          <label key={option.value} className="filter__checkbox" htmlFor={`hotel-type-${option.value}`}>
            <input
              className="filter__checkbox-input"
              type="checkbox"
              id={`hotel-type-${option.value}`}
              checked={selected.includes(option.value)}
              onChange={() => handleCheckboxChange(option.value)}
            />
            <span className={`filter__checkbox-text ${option.value === 'any' ? 'filter__checkbox-default' : ''}`}>
              {option.label}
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

export default HotelDropdown;