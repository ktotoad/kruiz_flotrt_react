"use client";

import React from "react";
import styled from "./SuccessfulPayment.module.css"
import {Link} from '@/shared/lib/router'
import Button from "../Button/Button";

const SuccessfulPayment = () => {
  return (
    <div className={styled.successfulPayment}>
      <div className={styled.successfulPayment__content}>
        <h2 className={styled.successfulPayment__title}>
          Отлично! Ваша заявка отправлена менеджеру туроператора.
        </h2>
        <p className={styled.successfulPayment__text}>
          Сейчас туроператор рассматривает вашу заявку. Как только он подтвердит
          бронь, мы сразу пришлём уведомление на ваш телефон и почту — <span className={styled.bold}>после
          этого можно будет перейти к оплате.</span>
        </p>
        <Link to={'/profile'}><Button>Личный кабинет</Button></Link>
        
      </div>
      <div className={styled.successfulPayment__image}>
        <img src="/assets/img/profile/successful_payment.png" alt="" />
      </div>
    </div>
  );
};

export default SuccessfulPayment;
