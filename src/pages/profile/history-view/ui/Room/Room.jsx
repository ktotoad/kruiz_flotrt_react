import styled from "./Room.module.css";
import RoomSwiper from "./room-swiper/RoomSwiper.jsx";
import RoomFlights from "./room-flight/RoomFlights.jsx";
import "swiper/css";
import "swiper/css/pagination";

const Room = ({ roomType = '', placement = '', hotelImages = [], tourData = null, flightsData = null , hotelData = null}) => {
  const roomTitle = roomType || placement || 'Номер';
  const roomDescription = tourData?.hotelDescription || 'Описание номера будет добавлено позже.';
  
  return (
    <article className={styled.room}>
      <h2 className={styled.room__title}>Ваш номер</h2>
      <article className={styled.room__card}>
        <div className={styled.info}>
          <div className={styled.details}>
            <h3 className={styled.details__title}>{roomTitle}</h3>
            {/* <ul className={styled.details__characteristics}>
              <li className={styled.characteristic}>
                <svg
                  className="characteristic__icon"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14 11.0826V4.91748C14 4.82876 13.9764 4.74164 13.9316 4.66506C13.8868 4.58847 13.8225 4.52519 13.7451 4.48169L8.24513 1.38794C8.17029 1.34584 8.08587 1.32373 8 1.32373C7.91413 1.32373 7.82971 1.34584 7.75487 1.38794L2.25487 4.48169C2.17754 4.52519 2.11318 4.58847 2.0684 4.66506C2.02361 4.74164 2 4.82876 2 4.91748V11.0826C2 11.1714 2.02361 11.2585 2.0684 11.3351C2.11318 11.4116 2.17754 11.4749 2.25487 11.5184L7.75487 14.6122C7.82971 14.6543 7.91413 14.6764 8 14.6764C8.08587 14.6764 8.17029 14.6543 8.24513 14.6122L13.7451 11.5184C13.8225 11.4749 13.8868 11.4116 13.9316 11.3351C13.9764 11.2585 14 11.1714 14 11.0826Z"
                    stroke="#212A33"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M13.9311 4.66414L8.0594 8.00001L2.06934 4.66357"
                    stroke="#212A33"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M8.05941 8L8.00073 14.6763"
                    stroke="#212A33"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <p className={styled.characteristic__name}>
                  Площадь номера 16 м²
                </p>
              </li>
              <li className={styled.characteristic}>
                <svg
                  viewBox="0 0 16 16"
                  xmlns="http://www.w3.org/2000/svg"
                  xmlns:xlink="http://www.w3.org/1999/xlink"
                  width="16.000000"
                  height="16.000000"
                  fill="none"
                  customFrame="#000000"
                >
                  <rect
                    id="Bed"
                    width="16.000000"
                    height="16.000000"
                    x="0.000000"
                    y="0.000000"
                    fill="rgb(255,255,255)"
                    fill-opacity="0"
                  />
                  <g id="Bed">
                    <path id="Vector" />
                    <path
                      id="Vector"
                      d="M6.5 10.5L6.5 5L13 5C13.5304 5 14.0391 5.21071 14.4142 5.58579C14.7893 5.96086 15 6.46957 15 7L15 10.5"
                      fill-rule="nonzero"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1"
                    />
                    <path
                      id="Vector"
                      d="M10 0L0 0"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1"
                      transform="matrix(0,1,-1,0,1,3)"
                    />
                    <path
                      id="Vector"
                      d="M1 10.5L15 10.5L15 13"
                      fill-rule="nonzero"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1"
                    />
                    <path
                      id="Vector"
                      d="M6.5 5L1 5"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1"
                    />
                  </g>
                </svg>

                <p className={styled.characteristic__name}>
                  1 двуспальная кровать или 2 односпальные кровати
                </p>
              </li>
            </ul> */}
            {/* <ul className={styled.details__metrics}>
              <li className={styled.metrica}>Для некурящих</li>
              <li className={styled.metrica}>Телевизор</li>
              <li className={styled.metrica}>Фен</li>
              <li className={styled.metrica}>Шкаф</li>
              <li className={styled.metrica}>Стул</li>
              <li className={styled.metrica}>Кресло</li>
              <li className={styled.metrica}>Интернет</li>
              <li className={styled.metrica}>Джакузи</li>
              <li className={styled.metrica}>Сейф</li>
              <li className={styled.metrica}>Постельное белье</li>
              <li className={styled.metrica}>Туалетные принадлежности</li>
            </ul> */}
          </div>
          
        </div>
        <div className={styled.description}>
          <h4 className={styled.description__title}>О номере</h4>
          {hotelData?.roomTypes ? (
            <div
              className={styled.description__text}
              dangerouslySetInnerHTML={{ __html: hotelData.roomTypes }}
            />
          ) : (
            <p className={styled.description__text}>
              {roomDescription}
            </p>
          )}
        </div>
      </article>
      <h2 className={styled.room__title}>Перелет</h2>
      <RoomFlights flightsData={flightsData} />
    </article>
  );
};

export default Room;
