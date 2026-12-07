import { useCabinsStore } from "@/shared/store/useCabinsStore";

import CabinCard from "@/entities/cabin-card";
import styled from "./CabinSelection.module.css";

const CabinSelection = ({ shipCabinTypes }) => {
  const { cabinsData } = useCabinsStore();
  const cabinTypes = Object.keys(cabinsData?.prices || {});
  console.log('cabinTypes: ', cabinTypes);
  
  return (
    <article id="cabin-selection" className={styled.cabins}>
      <div className={styled.cabins__header}>
        <h2 className={styled.cabins__title}>Выбор кают {cabinTypes.length == 0 ? 'морских круизов в разработке' : ''}</h2>
      </div>

      {cabinTypes.length > 0 ? <ul className={styled.cabins__list}>
        {cabinTypes?.map((typeId) => (
          <CabinCard key={typeId} typeId={typeId} shipCabinTypes={shipCabinTypes} />
        ))}
      </ul> : ''}
    </article>
  );
};

export default CabinSelection;
