"use client";

import styled from "./Buyer.module.css";

const Buyer = ({buyer}) => {
  return (
    <div className={styled.buyer}>
      <h4 className={styled.buyer__title}>{buyer.profile.last_name} {buyer.profile.first_name}</h4>

      <ul className={styled.buyer__info}>
        <li className={styled.buyer__infoRow}>
          <ul className={styled.buyer__dataList}>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>Гражданство</span>
              <span className={styled.buyer__dataValue}>Россия</span>
            </li>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>
                Серия и номер паспорта
              </span>
              <span className={styled.buyer__dataValue}>{buyer.profile.passport_series_number}</span>
            </li>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>
                Дата выдачи паспорта
              </span>
              <span className={styled.buyer__dataValue}>{buyer.profile.passport_issue_date}</span>
            </li>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>
                Паспорт действует до
              </span>
              <span className={styled.buyer__dataValue}>{buyer.profile.passport_valid_until}</span>
            </li>
          </ul>
        </li>
        <li className={styled.buyer__infoRow}>
          <ul className={styled.buyer__dataList}>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>Номер телефона</span>
              <span className={styled.buyer__dataValue}>{buyer.phone}</span>
            </li>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>Электронная почта</span>
              <span className={styled.buyer__dataValue}>{buyer.profile.email}</span>
            </li>
            <li className={styled.buyer__data}>
              <span className={styled.buyer__dataLabel}>Адрес проживания</span>
              <span className={styled.buyer__dataValue}>
                {buyer.profile.address ? buyer.profile.address : '-'}
              </span>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  );
};

export default Buyer;
