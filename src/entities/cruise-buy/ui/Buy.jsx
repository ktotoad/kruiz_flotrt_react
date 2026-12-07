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
    isReadyToBook,
    handleSelectCabin,
    handleShowOnScheme,
    handleBook,
  } = useCruiseBuyModel({ cruiseBuyData, ship, onSelectCabin });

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
      {selectedCabinPrice && <Tourists price={selectedCabinPrice} />}
      <PriceInfo price={selectedCabinPrice} adultCount={adultCount} />
      {error && <p className={styled.buy__error}>{error}</p>}
      <button
        type="button"
        className={styled.buy__button}
        onClick={isReadyToBook ? handleBook : handleSelectCabin}
        disabled={loading}
      >
        {loading ? "Сохранение…" : isReadyToBook ? "Забронировать" : "Выбрать каюту"}
      </button>
    </div>
  );
};

export default Buy;
