"use client";

import { useToursFilterStore } from "@/widgets/tour-filter/model/store";

const RatingDropdown = () => {
  const { filters, setFilter } = useToursFilterStore();

  const handleRatingSelect = (value, text) => {
    setFilter("rating", { value, text });
  };

  const currentValue = filters.rating?.value;
  return (
    <>
      <h3 className="filter__item--dropdown-title">Рейтинг</h3>
      <div className="filter__item--dropdown-list">
        <label className="filter__item--dropdown-list-el option">
          <input
            type="radio"
            name="rating"
            value="any_rating"
            className="option__radio"
            checked={currentValue === "any_rating"}
            onChange={(e) =>
              e.target.checked && handleRatingSelect("any_rating", "Любой")
            }
          />
          <span className="option__text">Любой</span>
        </label>
        <label className="filter__item--dropdown-list-el option">
          <input
            type="radio"
            name="rating"
            value="3.0"
            className="option__radio"
            checked={currentValue === "3.0"}
            onChange={(e) =>
              e.target.checked && handleRatingSelect("3.0", "3,0 и более")
            }
          />
          <span className="option__text">3,0 и более</span>
        </label>
        <label className="filter__item--dropdown-list-el option">
          <input
            type="radio"
            name="rating"
            value="3.5"
            className="option__radio"
            checked={currentValue === "3.5"}
            onChange={(e) =>
              e.target.checked && handleRatingSelect("3.5", "3,5 и более")
            }
          />
          <span className="option__text">3,5 и более</span>
        </label>
        <label className="filter__item--dropdown-list-el option">
          <input
            type="radio"
            name="rating"
            value="4.0"
            className="option__radio"
            checked={currentValue === "4.0"}
            onChange={(e) =>
              e.target.checked && handleRatingSelect("4.0", "4,0 и более")
            }
          />
          <span className="option__text">4,0 и более</span>
        </label>
        <label className="filter__item--dropdown-list-el option">
          <input
            type="radio"
            name="rating"
            value="4.5"
            className="option__radio"
            checked={currentValue === "4.5"}
            onChange={(e) =>
              e.target.checked && handleRatingSelect("4.5", "4,5 и более")
            }
          />
          <span className="option__text">4,5 и более</span>
        </label>
      </div>
    </>
  );
};

export default RatingDropdown;
