"use client";


import React, {useState} from 'react';
import styles from './DetailHeader.module.css';
import SaveButton from '../SaveButton/SaveButton'; // предполагаю, что у тебя есть
import ShareButton from '../ShareButton/ShareButton'; // предполагаю, что у тебя есть

const DetailHeader = ({
  title = 'Тур · Название отеля',
  rating = 8.5,
  ratingCount = 532,
  address = 'Богазкент, Белек',
  distanceToSea = '200 м до моря',
  onSaveToggle,   
  isSaved = false
}) => {
    
  return (
    <div className={styles.header}>
      {/* Заголовок + рейтинг */}
      <div className={styles.titleGroup}>
        <h2 className={styles.title}>{title}</h2>

        <div className={styles.ratingBadge}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="currentColor"
            className={styles.starIcon}
          >
            <path d="M9.15327 1.67326L10.3266 4.01993C10.4866 4.3466 10.9133 4.65993 11.2733 4.71993L13.3999 5.07326C14.7599 5.29993 15.0799 6.2866 14.0999 7.25993L12.4466 8.91326C12.1666 9.19326 12.0133 9.73326 12.0999 10.1199L12.5733 12.1666C12.9466 13.7866 12.0866 14.4133 10.6533 13.5666L8.65994 12.3866C8.29994 12.1733 7.70661 12.1733 7.33994 12.3866L5.34661 13.5666C3.91994 14.4133 3.05327 13.7799 3.42661 12.1666L3.89994 10.1199C3.98661 9.73326 3.83327 9.19326 3.55327 8.91326L1.89994 7.25993C0.926606 6.2866 1.23994 5.29993 2.59994 5.07326L4.72661 4.71993C5.07994 4.65993 5.50661 4.3466 5.66661 4.01993L6.83994 1.67326C7.47994 0.399928 8.51994 0.399928 9.15327 1.67326Z" />
          </svg>
          <span className={styles.ratingValue}>{rating}</span>
        </div>
      </div>

      {/* Детали + действия */}
      <div className={styles.detailsGroup}>
        <div className={styles.infoGroup}>
          {/* Рейтинг */}
          <div className={styles.ratingInfo}>
            <div className={"rating__mark"}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={styles.ratingIcon}
              >
                <path
                  d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z"
                  fill="white"
                />
                <path
                  d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z"
                  fill="white"
                />
              </svg>
              <span className={"rating__value"}>{rating}</span>
            </div>
            <span className={styles.ratingCount}>{ratingCount} оценок</span>
          </div>

          {/* Адрес */}
          <div className={styles.addressBadge}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className={styles.locationIcon}
            >
              <path
                d="M4.45094 2.08251C4.55558 2.02543 4.66677 2.11324 4.66677 2.23243V10.1266C4.66677 10.2648 4.57221 10.3814 4.45094 10.4475L3.0801 11.2292C2.12344 11.7775 1.33594 11.3225 1.33594 10.2142V4.53834C1.33594 4.17084 1.59844 3.71584 1.9251 3.52917L4.45094 2.08251Z"
                fill="#212A33"
              />
              <path
                d="M8.4719 3.50228C8.64223 3.58663 8.75 3.76027 8.75 3.95034V11.1621C8.75 11.5306 8.36495 11.7725 8.03298 11.6125L5.97048 10.6188C5.79748 10.5355 5.6875 10.3604 5.6875 10.1684V2.92891C5.6875 2.55805 6.07706 2.31626 6.4094 2.48085L8.4719 3.50228Z"
                fill="#212A33"
              />
              <path
                d="M12.833 3.78584V9.46167C12.833 9.82917 12.5705 10.2842 12.2438 10.4708L10.5191 11.4593C10.1858 11.6503 9.77051 11.4097 9.77051 11.0255V3.81366C9.77051 3.63414 9.86674 3.46841 10.0226 3.37942L11.0888 2.77084C12.0455 2.2225 12.833 2.6775 12.833 3.78584Z"
                fill="#212A33"
              />
            </svg>

            <div className={styles.addressText}>
              <span>{address}</span>
              <span className={styles.separator}>•</span>
              <span>{distanceToSea}</span>
            </div>
          </div>
        </div>

        {/* Кнопки действий */}
        <div className={styles.actionButtons}>
          <SaveButton saved={isSaved} 
            onClick={onSaveToggle} 
            />
          <ShareButton />
        </div>
      </div>
    </div>
  );
};

export default DetailHeader;