"use client";

import React from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import styled from "./Cabin.module.css";

const DeleteIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={styled.delete__icon}
  >
    <path
      d="M10.5 2.99023C8.835 2.82523 7.16 2.74023 5.49 2.74023C4.5 2.74023 3.51 2.79023 2.52 2.89023L1.5 2.99023"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.25 2.485L4.36 1.83C4.44 1.355 4.5 1 5.345 1H6.655C7.5 1 7.565 1.375 7.64 1.835L7.75 2.485"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.4252 4.57031L9.1002 9.60531C9.0452 10.3903 9.0002 11.0003 7.6052 11.0003H4.3952C3.0002 11.0003 2.9552 10.3903 2.9002 9.60531L2.5752 4.57031"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.16504 8.25H6.83004"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.75 6.25H7.25"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Cabin = ({ cabin, cabinPrice, ship, onShowOnScheme }) => {
  const { clearSelectedCabin } = useCabinsStore();
  const isSea = cabin?.isSea;

  return (
    <article className={styled.cabin}>
      <div className={styled.cabin__header}>
        <p className={styled.cabin__type}>Каюта</p>
        <button className={styled.delete} onClick={clearSelectedCabin}>
          <span className={styled.delete__text}>Удалить</span>
          <DeleteIcon />
        </button>
      </div>
      <div className={styled.cabin__body}>
        <div className={styled.cabin__info}>
          <h3 className={styled.cabin__info_title}>
            {cabinPrice?.type_name ?? "Каюта"}
          </h3>
          <p className={styled.cabin__info_text}>
            {isSea
              ? cabin?.deck || "—"
              : (
                <>
                  {cabin?.deck ?? "—"} ·{" "}
                  <span
                    className={styled.cabin__info_link}
                    onClick={onShowOnScheme}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        onShowOnScheme?.();
                      }
                    }}
                  >
                    На схеме
                  </span>
                </>
              )}
          </p>
        </div>
        <div className={styled.cabin__plate}>
          <p className={styled.cabin__plate_text}>
            {isSea
              ? cabin?.shipCabinId ? `Каюта ${cabin.name}` : `Категория ${cabin.name}`
              : cabin?.name
            }
          </p>
        </div>
      </div>
    </article>
  );
};

export default Cabin;
