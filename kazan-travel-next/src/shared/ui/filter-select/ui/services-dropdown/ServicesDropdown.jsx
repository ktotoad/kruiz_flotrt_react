"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import { useHotelGroupServices } from "@/shared/api/hooks/useTourvisor";
import Loader from "@/widgets/loader";

function servicesToLocalSelection(services) {
  if (!services || !Array.isArray(services)) return [];
  return [...services];
}

const ServicesDropdown = () => {
  const { setFilter, filters } = useToursFilterStore();
  const countryId = filters.destinationCountry?.value;
  
  // Получаем услуги отеля только если выбрана страна
  const { data: servicesData, isLoading } = useHotelGroupServices(countryId, !!countryId);

  // Преобразуем данные из API в формат для компонента
  const servicesOptions = useMemo(() => {
    if (!servicesData || !countryId) return [];
    
    const services = Array.isArray(servicesData)
      ? servicesData
      : (servicesData.data || servicesData.services || []);
    return services.map(item => ({
      value: item.id || item.serviceId || item.value,
      label: item.name || item.label || item.title || String(item.id),
    }));
  }, [servicesData, countryId]);

  const storedSelection = useMemo(
    () => servicesToLocalSelection(filters.services),
    [filters.services],
  );

  const [selected, setSelected] = useState(storedSelection);

  useEffect(() => {
    setSelected(storedSelection);
  }, [storedSelection]);

  const handleCheckboxChange = (value) => {
    const match = (v) => String(v) === String(value);
    if (selected.some(match)) {
      setSelected(selected.filter((v) => !match(v)));
    } else {
      setSelected([...selected, value]);
    }
  };

  const handleSubmit = () => {
    setFilter('services', selected);
  };

  if (isLoading) {
    return (
      <>
        <h3 className="filter__item--dropdown-title">Услуги</h3>
        <div className="filter__checkbox-group">
          <Loader variant="inline" />
        </div>
      </>
    );
  }

  if (!countryId) {
    return (
      <>
        <h3 className="filter__item--dropdown-title">Услуги</h3>
        <div className="filter__checkbox-group">
          {/* Пустой список, если страна не выбрана */}
        </div>
        <button className="filter__item--dropdown-submit-button" onClick={handleSubmit}>
          Выбрать
        </button>
      </>
    );
  }

  return (
    <>
      <h3 className="filter__item--dropdown-title">Услуги</h3>
      <div className="filter__checkbox-group">
        {servicesOptions.map((option) => (
          <label key={option.value} className="filter__checkbox" htmlFor={`service-${option.value}`}>
            <input
              className="filter__checkbox-input"
              type="checkbox"
              id={`service-${option.value}`}
              checked={selected.some((s) => String(s) === String(option.value))}
              onChange={() => handleCheckboxChange(option.value)}
            />
            <span className="filter__checkbox-text">{option.label}</span>
          </label>
        ))}
      </div>
      <button className="filter__item--dropdown-submit-button" onClick={handleSubmit}>
        Выбрать
      </button>
    </>
  );
};

export default ServicesDropdown;