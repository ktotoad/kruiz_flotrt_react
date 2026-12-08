"use client";

import styled from "./InfoDetails.module.css";

const InfoDetails = (props) => {
  const {
    square = '8,5',
    bedCount = 2,

  } = props;

  return (
    <ul className={styled.details}>
      <li className={styled.detail}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14 11.0826V4.91748C14 4.82876 13.9764 4.74164 13.9316 4.66506C13.8868 4.58847 13.8225 4.52519 13.7451 4.48169L8.24513 1.38794C8.17029 1.34584 8.08587 1.32373 8 1.32373C7.91413 1.32373 7.82971 1.34584 7.75487 1.38794L2.25487 4.48169C2.17754 4.52519 2.11318 4.58847 2.0684 4.66506C2.02361 4.74164 2 4.82876 2 4.91748V11.0826C2 11.1714 2.02361 11.2585 2.0684 11.3351C2.11318 11.4116 2.17754 11.4749 2.25487 11.5184L7.75487 14.6122C7.82971 14.6543 7.91413 14.6764 8 14.6764C8.08587 14.6764 8.17029 14.6543 8.24513 14.6122L13.7451 11.5184C13.8225 11.4749 13.8868 11.4116 13.9316 11.3351C13.9764 11.2585 14 11.1714 14 11.0826Z"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.9311 4.66414L8.0594 8.00001L2.06934 4.66357"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.05965 8L8.00098 14.6763"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className={styled.detail__text}>Площадь каюты {square} м²</p>
      </li>
      <li className={styled.detail}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6.5 10.5V5H13C13.5304 5 14.0391 5.21071 14.4142 5.58579C14.7893 5.96086 15 6.46957 15 7V10.5"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1 13V3"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1 10.5H15V13"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 5H1"
            stroke="#212A33"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className={styled.detail__text}>Каюта оборудована двумя односпальными кроватями</p>
      </li>
    </ul>
  );
};

export default InfoDetails;
