import React from 'react';
import { useCabinsStore } from '@/shared/store/useCabinsStore';
import Tariff from '../Tariff/Tariff';
import styled from './Tourists.module.css';

const Tourists = ({ price }) => {
  const { adultCount, incrementAdults, decrementAdults } = useCabinsStore();
  const adultPrice = price?.prices?.main_bottom?.adult ?? 0;

  return (
    <ul className={styled.tourists}>
      <Tariff
        className={styled.tourists__el}
        label="старше 15 лет"
        price={adultPrice}
        adult
        count={adultCount}
        onIncrement={incrementAdults}
        onDecrement={decrementAdults}
      />
    </ul>
  );
};

export default Tourists;