"use client";

import styled from "./TourOperator.module.css";

const TourOperator = (props) => {
  const {
    operatorName = "Туроператор",
    operatorLogo = "/assets/img/tours/funsun_logo.svg",
  } = props;
  return (
    <div className={styled.tourOperator}>
      <div className={styled.tourOperator__icon}>
        <img
          className={styled.tourOperator__image}
          src={operatorLogo}
          alt="Логотип туроператора"
        />
      </div>
      <div className={styled.tourOperator__info}>
        <span className={styled.tourOperator__name}>Туроператор</span>
        <h5 className={styled.tourOperator__title}>{operatorName}</h5>
      </div>
    </div>
  );
};

export default TourOperator;
