"use client";

import BackAndForth from "./BackAndForth/BackAndForth";
import Cabin from "./Cabin/Cabin";
import Tourists from "./Tourists/Tourists";
import PriceInfo from "./PriceInfo/PriceInfo";
import CruisePlate from "./CruisePlate/CruisePlate";
import { useCruiseBuyModel } from "../model/useCruiseBuyModel";

import styled from "./Buy.module.css";

const Buy = ({ cruiseBuyData, ship, onSelectCabin }) => {
  const {
    selectedCabin,
    selectedCabinPrice,
    adultCount,
    loading,
    error,
    riverPricingLoading,
    riverPricingError,
    isReadyToBook,
    handleSelectCabin,
    handleShowOnScheme,
    handleBook,
  } = useCruiseBuyModel({ cruiseBuyData, ship, onSelectCabin });

  const isRiver = !cruiseBuyData?.isSeaFormattedCabins;

  return (
    <div id="cruise-buy" className={styled.buy}>
      <h4 className={styled.buy__title}>
        {cruiseBuyData?.isSeaFormattedCabins ? 'Морской круиз' : 'Речной круиз'} · {cruiseBuyData?.beautifulName ?? cruiseBuyData?.routeShort}
      </h4>
      <div className={styled.cabin__footer}>
        <CruisePlate ship={ship} name={ship?.name} />
      </div>
      <BackAndForth props={cruiseBuyData} />
      
      {selectedCabin && (
        <Cabin
          cabin={selectedCabin}
          cabinPrice={selectedCabinPrice}
          ship={ship}
          onShowOnScheme={handleShowOnScheme}
        />
      )}
      {selectedCabinPrice && (
        <Tourists
          price={selectedCabinPrice}
          isSea={!!cruiseBuyData?.isSeaFormattedCabins}
        />
      )}
      <PriceInfo price={selectedCabinPrice} adultCount={adultCount} />
      {error && <p className={styled.buy__error}>{error}</p>}
      {isRiver && riverPricingError && (
        <p className={styled.buy__error}>{riverPricingError}</p>
      )}
      <button
        type="button"
        className={styled.buy__button}
        onClick={isReadyToBook ? handleBook : handleSelectCabin}
        disabled={loading || (isRiver && riverPricingLoading)}
      >
        {loading
          ? "Сохранение…"
          : isRiver && riverPricingLoading
            ? "Расчёт…"
            : isReadyToBook
              ? "Забронировать"
              : "Выбрать каюту"}
      </button>
    </div>
  );
};

export default Buy;
