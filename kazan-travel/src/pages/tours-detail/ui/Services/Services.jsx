import styled from "./Services.module.css";

const Services = () => {
  return (
    <div className={styled.services}>
      <header className={styled.services__header}>
        <h2 className={styled.services__title}>Услуги</h2>
        <p className={styled.services__text}>
          Оплачиваются на месте, полный список уточните в отеле
        </p>
      </header>
      <ul className={styled.services__list}>
        <li className={styled.service}>
          <div className={styled.service__logo}>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16.25 26.25V12.5H32.5C33.8261 12.5 35.0979 13.0268 36.0355 13.9645C36.9732 14.9021 37.5 16.1739 37.5 17.5V26.25"
                stroke="url(#paint0_linear_471_25697)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M2.5 32.5V7.5"
                stroke="url(#paint1_linear_471_25697)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M2.5 26.25H37.5V32.5"
                stroke="url(#paint2_linear_471_25697)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M16.25 12.5H2.5"
                stroke="url(#paint3_linear_471_25697)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_471_25697"
                  x1="32.655"
                  y1="31.4062"
                  x2="18.0752"
                  y2="17.0494"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint1_linear_471_25697"
                  x1="3.272"
                  y1="41.875"
                  x2="1.92148"
                  y2="41.8406"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint2_linear_471_25697"
                  x1="29.52"
                  y1="34.8437"
                  x2="26.0755"
                  y2="22.5532"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint3_linear_471_25697"
                  x1="13.115"
                  y1="13.875"
                  x2="12.876"
                  y2="11.7813"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className={styled.service__description}>
            <h3 className={styled.service__title}>Дополнительная кровать</h3>
            <p className={styled.services__text}>
              2 500 ₽ c гостя за ночь. Максимальное количество дополнительных
              кроватей 1
            </p>
          </div>
        </li>
        <li className={styled.service}>
          <div className={styled.service__logo}>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M13.125 5V11.25"
                stroke="url(#paint0_linear_471_25696)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M13.125 18.125V35"
                stroke="url(#paint1_linear_471_25696)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M17.5 5L18.75 12.5C18.75 13.9918 18.1574 15.4226 17.1025 16.4775C16.0476 17.5324 14.6168 18.125 13.125 18.125C11.6332 18.125 10.2024 17.5324 9.14752 16.4775C8.09263 15.4226 7.5 13.9918 7.5 12.5L8.75 5"
                stroke="url(#paint2_linear_471_25696)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M31.875 25H23.125C23.125 25 25 7.5 31.875 5V35"
                stroke="url(#paint3_linear_471_25696)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_471_25696"
                  x1="13.897"
                  y1="13.5937"
                  x2="12.5595"
                  y2="13.4574"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint1_linear_471_25696"
                  x1="13.897"
                  y1="41.3281"
                  x2="12.5475"
                  y2="41.2772"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint2_linear_471_25696"
                  x1="16.185"
                  y1="23.0469"
                  x2="4.47467"
                  y2="16.6514"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint3_linear_471_25696"
                  x1="29.88"
                  y1="46.25"
                  x2="18.4501"
                  y2="44.1259"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className={styled.service__description}>
            <h3 className={styled.service__title}>Детское питание</h3>
            <p className={styled.services__text}>
              720 ₽ завтрак. Возраст ребенка 7 – 12 лет.
            </p>
          </div>
        </li>
        <li className={styled.service}>
          <div className={styled.service__logo}>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M28.3333 28.3332C32.9357 28.3332 36.6667 24.6022 36.6667 19.9998C36.6667 15.3975 32.9357 11.6665 28.3333 11.6665C23.731 11.6665 20 15.3975 20 19.9998C20 24.6022 23.731 28.3332 28.3333 28.3332Z"
                stroke="url(#paint0_linear_471_25698)"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M20.0001 36.6667C24.6025 36.6667 28.3334 32.9357 28.3334 28.3333C28.3334 23.731 24.6025 20 20.0001 20C15.3977 20 11.6667 23.731 11.6667 28.3333C11.6667 32.9357 15.3977 36.6667 20.0001 36.6667Z"
                stroke="url(#paint1_linear_471_25698)"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M20.0001 20.0002C24.6025 20.0002 28.3334 16.2692 28.3334 11.6668C28.3334 7.06446 24.6025 3.3335 20.0001 3.3335C15.3977 3.3335 11.6667 7.06446 11.6667 11.6668C11.6667 16.2692 15.3977 20.0002 20.0001 20.0002Z"
                stroke="url(#paint2_linear_471_25698)"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M11.6666 28.3332C16.269 28.3332 19.9999 24.6022 19.9999 19.9998C19.9999 15.3975 16.269 11.6665 11.6666 11.6665C7.06421 11.6665 3.33325 15.3975 3.33325 19.9998C3.33325 24.6022 7.06421 28.3332 11.6666 28.3332Z"
                stroke="url(#paint3_linear_471_25698)"
                stroke-width="1.5"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_471_25698"
                  x1="32.8667"
                  y1="34.5832"
                  x2="16.8471"
                  y2="24.3761"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint1_linear_471_25698"
                  x1="24.5334"
                  y1="42.9167"
                  x2="8.51382"
                  y2="32.7095"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint2_linear_471_25698"
                  x1="24.5334"
                  y1="26.2502"
                  x2="8.51382"
                  y2="16.043"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
                <linearGradient
                  id="paint3_linear_471_25698"
                  x1="16.1999"
                  y1="34.5832"
                  x2="0.180326"
                  y2="24.3761"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#318EEC" />
                  <stop offset="1" stop-color="#00D5FF" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className={styled.service__description}>
            <h3 className={styled.service__title}>Оздоровительные услуги</h3>
            <p className={styled.services__text}>
              SPA-процедуры, массаж, сауны, бани, салоны красоты
            </p>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default Services;
