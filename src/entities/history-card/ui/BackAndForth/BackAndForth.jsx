import styled from "./BackAndForth.module.css";

function formatShort(dateVal) {
  if (!dateVal) return "";
  const d = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

const BackAndForth = (props) => {
  const { className = "", dateDeparture, dateReturn, nights = "7 ночей", meal = "Без питания" } = props;
  const dateFrom = formatShort(dateDeparture) || "10 дек";
  const dateTo = formatShort(dateReturn) || "17 дек";
  return (
    <article className={`${styled.back_and_forth} ${className}`}>
      <div className={styled.date}>
        <h5 className={styled.date__title}>Заезд</h5>
        <p className={styled.date__value}>{dateFrom}</p>
      </div>
      <div className={styled.date__info}>
        <p className={styled.nights}>{nights}</p>
        <div className={styled.strip}></div>
        <div className={styled.food}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.9375 1.5V3.375"
              stroke="#212A33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3.9375 5.4375V10.5"
              stroke="#212A33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5.25 1.5L5.625 3.75C5.625 4.19755 5.44721 4.62677 5.13074 4.94324C4.81427 5.25971 4.38505 5.4375 3.9375 5.4375C3.48995 5.4375 3.06072 5.25971 2.74426 4.94324C2.42779 4.62677 2.25 4.19755 2.25 3.75L2.625 1.5"
              stroke="#212A33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.5625 7.5H6.9375C6.9375 7.5 7.5 2.25 9.5625 1.5V10.5"
              stroke="#212A33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className={styled.food__text}>{meal}</p>
        </div>
      </div>
      <div className={styled.date}>
        <h5 className={styled.date__title}>Выезд</h5>
        <p className={styled.date__value}>{dateTo}</p>
      </div>
    </article>
  );
};

export default BackAndForth;
