import {
  formatDate,
  formatTime,
  getStayDuration,
} from "@/shared/utils/cruiseDetailUtils";
import styled from "./ExcursionRoute.module.css";

const ExcursionRoute = ({ index, route, lastIndex }) => {
  const dayOnBoard = route?.city?.name_en === "Day on board" ? true : false;
  const routeName = route?.city?.name ? route?.city?.name : route?.place;

  return (
    <li
      className={styled.route}
      style={index == 0 ? { alignItems: "flex-start" } : {}}
    >
      <div
        className={styled.content}
        style={dayOnBoard ? { padding: "10px 5px" } : {}}
      >
        <div className={styled.content__header}>
          <article className={styled.day}>{index + 1} день</article>
          <p className={styled.date}>{formatDate(route.dateArrival)}</p>
        </div>
        <div className={styled.content__body}>
          <h3 className={styled.title}>
            {dayOnBoard
              ? routeName
              : `${
                  index == 0
                    ? `${formatTime(route.dateArrival)} · Отправление из`
                    : `${formatTime(route.dateArrival)} · Прибытие в`
                } ${routeName}`}
          </h3>
          {/* {!dayOnBoard && (
            <p className={styled.description}>
              {route.place}
            </p>
          )} */}
        </div>

        {!dayOnBoard && index !== 0 && index !== lastIndex && (
          <div className={styled.content__footer}>
            <ul className={styled.details}>
              <li className={styled.detail}>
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
                    id="vuesax/linear/clock"
                    width="16.000000"
                    height="16.000000"
                    x="0.000000"
                    y="0.000000"
                    fill="rgb(255,255,255)"
                    fill-opacity="0"
                  />
                  <g id="vuesax/linear/clock">
                    <g id="clock">
                      <path
                        id="Vector"
                        d="M7.99967 14.6663C4.31967 14.6663 1.33301 11.6797 1.33301 7.99967C1.33301 4.31967 4.31967 1.33301 7.99967 1.33301C11.6797 1.33301 14.6663 4.31967 14.6663 7.99967C14.6663 11.6797 11.6797 14.6663 7.99967 14.6663Z"
                        fill-rule="nonzero"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.000000"
                      />
                      <path
                        id="Vector"
                        d="M10.4729 10.1202L8.40626 8.88684C8.04626 8.6735 7.75293 8.16017 7.75293 7.74017L7.75293 5.00684"
                        fill-rule="nonzero"
                        stroke="rgb(33,42,51)"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.000000"
                      />
                      <path id="Vector" opacity="0" />
                    </g>
                  </g>
                </svg>
                <p className={styled.detail__text}>
                  Стоянка в {route.city?.name} ·
                  <span className={styled.detail__time}>
                    {" "}
                    {getStayDuration(
                      route.dateArrival,
                      route.dateDeparture,
                    )}{" "}
                  </span>
                </p>
              </li>
              <li className={styled.detail}>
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
                    id="ArrowFatLinesRight"
                    width="16.000000"
                    height="16.000000"
                    x="0.000000"
                    y="0.000000"
                    fill="rgb(255,255,255)"
                    fill-opacity="0"
                  />
                  <g id="ArrowFatLinesRight">
                    <path id="Vector" />
                    <path
                      id="Vector"
                      d="M14.5 8L8.5 14L8.5 11L6.5 11L6.5 5L8.5 5L8.5 2L14.5 8Z"
                      fill-rule="nonzero"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.000000"
                    />
                    <path
                      id="Vector"
                      d="M6 0L0 0"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.000000"
                      transform="matrix(0,1,-1,0,2.5,5)"
                    />
                    <path
                      id="Vector"
                      d="M6 0L0 0"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.000000"
                      transform="matrix(0,1,-1,0,4.5,5)"
                    />
                  </g>
                </svg>
                <p className={styled.detail__text}>
                  Отправление в{" "}
                  <span className={styled.detail__time}>
                    {formatTime(route.dateDeparture)}
                  </span>
                  {/* . Посадка на теплоход с 18:00 */}
                </p>
              </li>
            </ul>
            {/* <button className={styled.button__more}>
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
                  id="vuesax/linear/arrow-square-down"
                  width="16.000000"
                  height="16.000000"
                  x="0.000000"
                  y="0.000000"
                  fill="rgb(255,255,255)"
                  fill-opacity="0"
                />
                <g id="vuesax/linear/arrow-square-down">
                  <g id="arrow-square-down">
                    <path
                      id="Vector"
                      d="M9.99967 14.6663C13.333 14.6663 14.6663 13.333 14.6663 9.99967L14.6663 5.99967C14.6663 2.66634 13.333 1.33301 9.99967 1.33301L5.99967 1.33301C2.66634 1.33301 1.33301 2.66634 1.33301 5.99967L1.33301 9.99967C1.33301 13.333 2.66634 14.6663 5.99967 14.6663L9.99967 14.6663Z"
                      fill-rule="nonzero"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.000000"
                    />
                    <path
                      id="Vector"
                      d="M5.64648 7.09326L7.99982 9.43993L10.3532 7.09326"
                      fill-rule="nonzero"
                      stroke="rgb(33,42,51)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.000000"
                    />
                    <path
                      id="Vector"
                      opacity="0"
                      transform="matrix(-1,-1.22465e-16,1.22465e-16,-1,16,16)"
                    />
                  </g>
                </g>
              </svg>
              Подробнее
            </button> */}
          </div>
        )}
      </div>

      {false && (
        <div className={styled.image__wrapper}>
          <img
            className={styled.image}
            src="/assets/img/news/02.jpg"
            alt="Картинка точки маршрута"
          />
        </div>
      )}
    </li>
  );
};

export default ExcursionRoute;
