"use client";

import React from "react";
import FilterSelect from "@/shared/ui/filter-select";
import HotelClassFilter from "./HotelClassFilter";
import HotelDropdown from "@/shared/ui/filter-select/ui/hotel-dropdown/HotelDropdown.jsx";
import RatingDropdown from "@/shared/ui/filter-select/ui/rating-dropdown/RatingDropdown.jsx";
import MealDropdown from "@/shared/ui/filter-select/ui/meal-dropdown/MealDropdown.jsx";
import ServicesDropdown from "@/shared/ui/filter-select/ui/services-dropdown/ServicesDropdown.jsx";
import { useToursFilterStore } from "../model/store";

const HotelFiltersRow = () => {
  const { filters } = useToursFilterStore();

  return (
    <>
      <HotelClassFilter />

      <FilterSelect
        label="Тип отеля"
        selectedText={
          filters.hotelType
            ? `Выбрано (${filters.hotelType.length})`
            : "Тип отеля / тура"
        }
        dropdownClassName={"hotel__dropdown"}
      >
        <HotelDropdown />
      </FilterSelect>

      <FilterSelect
        label="Питание"
        selectedText={filters.meal?.text}
        dropdownClassName={"meal__dropdown"}
      >
        <MealDropdown />
      </FilterSelect>

      <FilterSelect
        label="Рейтинг"
        selectedText={filters.rating?.text}
        dropdownClassName={"rating__dropdown"}
      >
        <RatingDropdown />
      </FilterSelect>

      <FilterSelect
        label="Услуги отеля"
        selectedText={
          filters.services?.length > 0
            ? `Выбрано (${filters.services.length})`
            : "Услуги отеля"
        }
        dropdownClassName={"services__dropdown"}
      >
        <ServicesDropdown />
      </FilterSelect>
    </>
  );
};

export default HotelFiltersRow;
