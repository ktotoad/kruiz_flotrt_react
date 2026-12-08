"use client";

import React from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import styled from "./Details.module.css";

const Details = ({ cabins }) => {
  const { selectCabin, selectedCabin } = useCabinsStore();
  const availableCabins = cabins?.filter((c) => c.status === 0) ?? [];

  const handleSelectCabin = (cabin) => {
    selectCabin(cabin);
    document.getElementById("cruise-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={styled.details}>
      <div className={styled.deck}>
        <h2 className={styled.title}>Палуба</h2>
        <ul className={styled.tabs}>
          <li className={styled.tab}>
            <button className={styled.deck__tab}>
              <p className={styled.tab__name}>{availableCabins[0]?.deck}</p>
              <div className={styled.deck__tab_count}>{availableCabins.length}</div>
            </button>
          </li>
        </ul>
      </div>
      <div className={styled.cabin}>
        <h2 className={styled.title}>Каюты</h2>
        <ul className={styled.tabs}>
          {availableCabins.map((cabin) => {
            const isSelected = selectedCabin?.name === cabin.name && selectedCabin?.type_id === cabin.type_id;
            return (
              <li className={styled.tab} key={cabin.name}>
                <button
                  className={`${styled.cabin__tab} ${isSelected ? styled.cabin__tab_active : ""}`}
                  onClick={() => handleSelectCabin(cabin)}
                >
                  <p className={styled.tab__name}>{cabin.name}</p>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7 0C3.143 0 0 3.143 0 7C0 10.857 3.143 14 7 14C10.857 14 14 10.857 14 7C14 3.143 10.857 0 7 0ZM9.8 7.525H7.525V9.8C7.525 10.087 7.287 10.325 7 10.325C6.713 10.325 6.475 10.087 6.475 9.8V7.525H4.2C3.913 7.525 3.675 7.287 3.675 7C3.675 6.713 3.913 6.475 4.2 6.475H6.475V4.2C6.475 3.913 6.713 3.675 7 3.675C7.287 3.675 7.525 3.913 7.525 4.2V6.475H9.8C10.087 6.475 10.325 6.713 10.325 7C10.325 7.287 10.087 7.525 9.8 7.525Z"
                      fill="url(#paint0_linear_863_8524)"
                    />
                    <defs>
                      <linearGradient
                        id="paint0_linear_863_8524"
                        x1="10.808"
                        y1="19.25"
                        x2="-2.64846"
                        y2="10.676"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#222D75" />
                        <stop offset="1" stopColor="#222D75" />
                      </linearGradient>
                    </defs>
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Details;
