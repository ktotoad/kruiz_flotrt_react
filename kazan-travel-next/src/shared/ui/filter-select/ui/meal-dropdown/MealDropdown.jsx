"use client";

import { useToursFilterStore } from "@/widgets/tour-filter/model/store";
import { useMeals } from "@/shared/api/hooks/useTourvisor";
import { useMemo } from "react";
import Loader from "@/widgets/loader";

const MealDropdown = () => {
  const { filters, setFilter } = useToursFilterStore();
  const { data: mealsData, isLoading } = useMeals();

  // Преобразуем данные из API в формат для компонента
  const mealOptions = useMemo(() => {
    if (!mealsData) return [];
    
    // Добавляем опцию "Любое" в начало
    const options = [{ value: "any_meal", text: "Любое" }];
    
    // Предполагаем, что API возвращает массив объектов с полями id, name, code и т.д.
    const meals = Array.isArray(mealsData)
      ? mealsData
      : (mealsData.data || mealsData.meals || []);
    
    meals.forEach(item => {
      const code = item.name;
      const text = item.russianName;
      
      options.push({
        value: item.id ,
        text: text,
        bold: code,
      });
    });


    return options;
  }, [mealsData]);

  const handleRatingSelect = (value, text) => {
    setFilter("meal", { value, text });
  };

  if (isLoading) {
    return (
      <>
        <h3 className="filter__item--dropdown-title">Питание</h3>
        <div className="filter__item--dropdown-list">
          <Loader variant="inline" />
        </div>
      </>
    );
  }

  return (
    <>
      <h3 className="filter__item--dropdown-title">Питание</h3>
      <div className="filter__item--dropdown-list">
        {mealOptions.map((option) => (
          <label
            key={option.value}
            className="filter__item--dropdown-list-el option"
          >
            <input
              type="radio"
              name="meal"
              value={option.value}
              className="option__radio"
              checked={filters.meal?.value === option.value}
              onChange={(e) => {
                e.target.checked && handleRatingSelect(option.value, option.text);
              }}
            />
            <span className="option__text">
              {option.bold ? (
                <>
                  <span className="option__text-bold">{option.bold}</span> -{" "}
                  {option.text}
                </>
              ) : (
                option.text
              )}
            </span>
          </label>
        ))}
      </div>
    </>
  );
};

export default MealDropdown;
