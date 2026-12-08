"use client";

import React from "react";

const SearchIcon = () => (
  <svg
    className="filter__item--search-logo"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M7.25 12.5C10.1495 12.5 12.5 10.1495 12.5 7.25C12.5 4.35051 10.1495 2 7.25 2C4.35051 2 2 4.35051 2 7.25C2 10.1495 4.35051 12.5 7.25 12.5Z"
      stroke="#212A33"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.9619 10.9624L13.9995 13.9999"
      stroke="#212A33"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const HotelSearch = ({
  countryId,
  hotelSearchTerm,
  setFilter,
  filteredHotelsList,
  isLoadingHotels,
  selectedHotelIds,
  toggleHotelId,
  handleHotelsScroll,
  isFetchingNextPage,
}) => (
  <div className="filter__item filter__item--search search">
    <div className="search__head">
      <div className="search__head-wrapper">
        <SearchIcon />
        <input
          type="text"
          className="filter__input"
          placeholder={
            !countryId
              ? "Сначала выберите страну"
              : "Введите название отеля"
          }
          value={hotelSearchTerm}
          onChange={(e) => setFilter("hotelSearch", e.target.value)}
          disabled={!countryId}
        />
      </div>
    </div>

    <div className="filter__checkbox-group" onScroll={handleHotelsScroll}>
      {!countryId ? (
        <span
          className="loader"
          style={{ width: `24px`, height: "24px" }}
        ></span>
      ) : isLoadingHotels ? (
        <p
          style={{
            padding: "10px",
            color: "#adb7c0",
            fontSize: "14px",
          }}
        >
          Загрузка отелей...
        </p>
      ) : (
        <>
          <label className="filter__checkbox" htmlFor="hotel-any">
            <input
              className="filter__checkbox-input"
              type="checkbox"
              id="hotel-any"
              checked={selectedHotelIds.length === 0}
              onChange={() => setFilter("hotelIds", [])}
            />
            <span className="filter__checkbox-text filter__checkbox-default">
              Любой отель
            </span>
          </label>
          {filteredHotelsList.length === 0 ? (
            <p
              style={{
                padding: "10px",
                color: "#adb7c0",
                fontSize: "14px",
              }}
            >
              Ничего не найдено
            </p>
          ) : (
            filteredHotelsList.map((hotel) => {
              const id = Number(hotel.id);
              const isChecked =
                Number.isFinite(id) && selectedHotelIds.includes(id);
              const metaParts = [];
              if (hotel.category != null)
                metaParts.push(`${hotel.category}★`);
              if (hotel.rating != null)
                metaParts.push(`рейтинг ${hotel.rating}`);
              const meta =
                metaParts.length > 0
                  ? ` (${metaParts.join(", ")})`
                  : "";

              return (
                <label
                  key={hotel.id}
                  className="filter__checkbox"
                  htmlFor={`hotel-${hotel.id}`}
                >
                  <input
                    className="filter__checkbox-input"
                    type="checkbox"
                    id={`hotel-${hotel.id}`}
                    checked={isChecked}
                    onChange={() => toggleHotelId(hotel.id)}
                  />
                  <span className="filter__checkbox-text">
                    {hotel.name}
                    {meta}
                  </span>
                </label>
              );
            })
          )}
          {isFetchingNextPage ? (
            <p
              style={{
                padding: "6px 10px",
                color: "#adb7c0",
                fontSize: "13px",
              }}
            >
              Загрузка ещё отелей...
            </p>
          ) : null}
        </>
      )}
    </div>
  </div>
);

export default HotelSearch;
