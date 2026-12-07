import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import styled from "./NavigationMenu.module.css";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useHistoryFilterStore } from '@/pages/profile/model/historyFilterStore';
import { useAuthStore } from '@/shared/store/useAuthStore';
import { getTourOrderList, getCruiseOrderList } from '@/shared/api/orderApi';
import {
  CruiseIcon,
  ToursIcon,
  AviationIcon,
  HotelsIcon,
} from "@/pages/profile/ui/icons";

const navList = [
  { id: 1, name: "Круизы", value: 0, type: "cruise", icon: <CruiseIcon />, src: 'trips/cruise' },
  { id: 2, name: "Туры", value: 0, type: "tour", icon: <ToursIcon />, src: 'trips/tours' },
  // { id: 3, name: "Авиа", value: 0, type: "avia", icon: <AviationIcon />, src: 'trips/avia' },
  // { id: 4, name: "Отели", value: 0, type: "hotel", icon: <HotelsIcon />, src: 'trips/hotels' },
];

const NavigationMenu = () => {
  const [activeId, setActiveId] = useState();
  const location = useLocation();
  const navigate = useNavigate();
  const isHistoryPage = location.pathname.includes('/profile/history');
  const isPersonalPage = location.pathname.includes('/profile/personal');
  const { typeFilter, setTypeFilter } = useHistoryFilterStore();
  const logout = useAuthStore((s) => s.logout);

  const { data: tourOrders = [] } = useQuery({
    queryKey: ['tourOrders'],
    queryFn: getTourOrderList,
  });
  /** Туры в «Выбранные»: не active / confirmed / cancelled (как на /profile/trips/tours). */
  const HIDDEN_FOR_COUNT_STATUSES = ['active', 'confirmed', 'cancelled'];
  const tourCount = tourOrders.filter(
    (order) => !HIDDEN_FOR_COUNT_STATUSES.includes(order?.status)
  ).length;

  const { data: cruiseOrders = [] } = useQuery({
    queryKey: ['cruiseOrders'],
    queryFn: getCruiseOrderList,
  });

  /** Круизы в «Мои круизы» (/profile/trips/cruise): только черновик и заявка — как в SelectedCruises. */
  const normalizeCruiseStatus = (raw) => {
    const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    return s || null;
  };
  const TRIPS_CRUISE_STATUSES = ['draft', 'request'];
  const cruiseCount = cruiseOrders.filter((order) =>
    TRIPS_CRUISE_STATUSES.includes(normalizeCruiseStatus(order?.status))
  ).length;

  const getDisplayValue = (navEl) => {
    if (navEl.type === 'tour') return tourCount;
    if (navEl.type === 'cruise') return cruiseCount;
    return navEl.value;
  };

  /** Выход из аккаунта: сброс сессии + редирект на главную */
  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  return (
    <nav className={styled.navigation}>
      <ul className={styled.navigation__list}>
        {navList.map((navEl) => {
          const isActive = isHistoryPage
            ? typeFilter === navEl.type
            : false;

          if (false) {//if (isHistoryPage) {
            // На странице History — кнопка-фильтр
            return (
              <li key={navEl.id}>
                <button
                  className={`${styled.navigation__el} ${isActive ? styled.active : ''}`}
                  onClick={() => setTypeFilter(navEl.type)}
                >
                  {navEl.icon}
                  <span className={styled.navigation__name}>{navEl.name}</span>
                  <div className={styled.navigation__count}>
                    <span className={styled.navigation__value}>{getDisplayValue(navEl)}</span>
                  </div>
                </button>
              </li>
            );
          }

          // На всех остальных страницах — обычный NavLink
          return (
            <li key={navEl.id}>
              <NavLink
                to={navEl.src}
                className={({ isActive }) =>
                  `${styled.navigation__el} ${isActive ? styled.active : ''}`
                }
              >
                {navEl.icon}
                <span className={styled.navigation__name}>{navEl.name}</span>
                <div className={styled.navigation__count}>
                  <span className={styled.navigation__value}>{getDisplayValue(navEl)}</span>
                </div>
              </NavLink>
            </li>
          );
        })}
      </ul>
      <ul className={styled.controls}>
        <li>
          <NavLink to="history" className={`${styled.control} ${isHistoryPage ? styled.active : ''}`}>
            <svg
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
              xmlns:xlink="http://www.w3.org/1999/xlink"
              width="16.000000"
              height="16.000000"
              fill="none"
              customFrame="currentColor"
            >
              <rect
                id="vuesax/bold/menu"
                width="16.000000"
                height="16.000000"
                x="0.000000"
                y="0.000000"
                fill="rgb(255,255,255)"
                fill-opacity="0"
              />
              <g id="vuesax/bold/menu">
                <g id="menu">
                  <path
                    id="Vector"
                    d="M10.793 1.33333L5.20634 1.33333C2.77967 1.33333 1.33301 2.77999 1.33301 5.20666L1.33301 10.7867C1.33301 13.22 2.77967 14.6667 5.20634 14.6667L10.7863 14.6667C13.213 14.6667 14.6597 13.22 14.6597 10.7933L14.6597 5.20666C14.6663 2.77999 13.2197 1.33333 10.793 1.33333ZM11.333 11.5L4.66634 11.5C4.39301 11.5 4.16634 11.2733 4.16634 11C4.16634 10.7267 4.39301 10.5 4.66634 10.5L11.333 10.5C11.6063 10.5 11.833 10.7267 11.833 11C11.833 11.2733 11.6063 11.5 11.333 11.5ZM11.333 8.49999L4.66634 8.49999C4.39301 8.49999 4.16634 8.27333 4.16634 7.99999C4.16634 7.72666 4.39301 7.49999 4.66634 7.49999L11.333 7.49999C11.6063 7.49999 11.833 7.72666 11.833 7.99999C11.833 8.27333 11.6063 8.49999 11.333 8.49999ZM11.333 5.49999L4.66634 5.49999C4.39301 5.49999 4.16634 5.27333 4.16634 4.99999C4.16634 4.72666 4.39301 4.49999 4.66634 4.49999L11.333 4.49999C11.6063 4.49999 11.833 4.72666 11.833 4.99999C11.833 5.27333 11.6063 5.49999 11.333 5.49999Z"
                    fill="currentColor"
                    fill-rule="nonzero"
                  />
                  <path
                    id="Vector"
                    opacity="0"
                    transform="matrix(-1,-1.22465e-16,1.22465e-16,-1,16,16)"
                  />
                </g>
              </g>
            </svg>

            <span className={styled.control__name}>История</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="personal" className={`${styled.control} ${isPersonalPage ? styled.active : ''}`}>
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
                id="vuesax/bold/profile-circle"
                width="16.000000"
                height="16.000000"
                x="0.000000"
                y="0.000000"
                fill="rgb(255,255,255)"
                fill-opacity="0"
              />
              <g id="vuesax/bold/profile-circle">
                <g id="profile-circle">
                  <path
                    id="Vector"
                    d="M14.6668 7.99999C14.6668 4.32666 11.6735 1.33333 8.00016 1.33333C4.32683 1.33333 1.3335 4.32666 1.3335 7.99999C1.3335 9.93333 2.16683 11.6733 3.48683 12.8933C3.48683 12.9 3.48683 12.9 3.48016 12.9067C3.54683 12.9733 3.62683 13.0267 3.6935 13.0867C3.7335 13.12 3.76683 13.1533 3.80683 13.18C3.92683 13.28 4.06016 13.3733 4.18683 13.4667C4.2335 13.5 4.2735 13.5267 4.32016 13.56C4.44683 13.6467 4.58016 13.7267 4.72016 13.8C4.76683 13.8267 4.82016 13.86 4.86683 13.8867C5.00016 13.96 5.14016 14.0267 5.28683 14.0867C5.34016 14.1133 5.3935 14.14 5.44683 14.16C5.5935 14.22 5.74016 14.2733 5.88683 14.32C5.94016 14.34 5.9935 14.36 6.04683 14.3733C6.20683 14.42 6.36683 14.46 6.52683 14.5C6.5735 14.5133 6.62016 14.5267 6.6735 14.5333C6.86016 14.5733 7.04683 14.6 7.24016 14.62C7.26683 14.62 7.2935 14.6267 7.32016 14.6333C7.54683 14.6533 7.7735 14.6667 8.00016 14.6667C8.22683 14.6667 8.4535 14.6533 8.6735 14.6333C8.70016 14.6333 8.72683 14.6267 8.7535 14.62C8.94683 14.6 9.1335 14.5733 9.32016 14.5333C9.36683 14.5267 9.4135 14.5067 9.46683 14.5C9.62683 14.46 9.7935 14.4267 9.94683 14.3733C10.0002 14.3533 10.0535 14.3333 10.1068 14.32C10.2535 14.2667 10.4068 14.22 10.5468 14.16C10.6002 14.14 10.6535 14.1133 10.7068 14.0867C10.8468 14.0267 10.9868 13.96 11.1268 13.8867C11.1802 13.86 11.2268 13.8267 11.2735 13.8C11.4068 13.72 11.5402 13.6467 11.6735 13.56C11.7202 13.5333 11.7602 13.5 11.8068 13.4667C11.9402 13.3733 12.0668 13.28 12.1868 13.18C12.2268 13.1467 12.2602 13.1133 12.3002 13.0867C12.3735 13.0267 12.4468 12.9667 12.5135 12.9067C12.5135 12.9 12.5135 12.9 12.5068 12.8933C13.8335 11.6733 14.6668 9.93333 14.6668 7.99999ZM11.2935 11.3133C9.48683 10.1 6.52683 10.1 4.70683 11.3133C4.4135 11.5067 4.1735 11.7333 3.9735 11.98C2.96016 10.9533 2.3335 9.54666 2.3335 7.99999C2.3335 4.87333 4.8735 2.33333 8.00016 2.33333C11.1268 2.33333 13.6668 4.87333 13.6668 7.99999C13.6668 9.54666 13.0402 10.9533 12.0268 11.98C11.8335 11.7333 11.5868 11.5067 11.2935 11.3133Z"
                    fill="currentColor"
                    fill-rule="nonzero"
                  />
                  <path
                    id="Vector"
                    d="M8 4.62C6.62 4.62 5.5 5.74 5.5 7.12C5.5 8.47333 6.56 9.57333 7.96667 9.61333C7.98667 9.61333 8.01333 9.61333 8.02667 9.61333C8.04 9.61333 8.06 9.61333 8.07333 9.61333C8.08 9.61333 8.08667 9.61333 8.08667 9.61333C9.43333 9.56666 10.4933 8.47333 10.5 7.12C10.5 5.74 9.38 4.62 8 4.62Z"
                    fill="currentColor"
                    fill-rule="nonzero"
                  />
                  <path
                    id="Vector"
                    opacity="0"
                    transform="matrix(-1,-1.22465e-16,1.22465e-16,-1,16,16)"
                  />
                </g>
              </g>
            </svg>

            <span className={styled.control__name}>Профиль</span>
          </NavLink>
        </li>
        <li>
          <button onClick={handleLogout} className={styled.control} style={{ cursor: 'pointer' }}>
            <svg
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
              width="16.000000"
              height="16.000000"
              fill="none"
            >
              <rect
                width="16.000000"
                height="16.000000"
                x="0.000000"
                y="0.000000"
                fill="rgb(255,255,255)"
                fillOpacity="0"
                transform="matrix(6.12323e-17,1,-1,6.12323e-17,16,0)"
              />
              <g>
                <g>
                  <path
                    d="M9.86667 0L7.16667 0L7.16667 4.16667C7.16667 4.44 6.94 4.66667 6.66667 4.66667C6.39333 4.66667 6.16667 4.44 6.16667 4.16667L6.16667 0L3.46667 0C1.33333 0 0 1.33333 0 3.46667L0 5.19333C0 7.33333 1.33333 8.66667 3.46667 8.66667L9.86 8.66667C11.9933 8.66667 13.3267 7.33333 13.3267 5.2L13.3267 3.46667C13.3333 1.33333 12 0 9.86667 0Z"
                    fill="currentColor"
                    fillRule="nonzero"
                    transform="matrix(6.12323e-17,1,-1,6.12323e-17,10,1.33333)"
                  />
                  <path
                    d="M3.23167 1.705L4.61167 3.085C4.71167 3.185 4.83833 3.23167 4.965 3.23167C5.09167 3.23167 5.21833 3.185 5.31833 3.085C5.51167 2.89167 5.51167 2.57167 5.31833 2.37833L3.085 0.145C2.89167 -0.0483333 2.57167 -0.0483333 2.37833 0.145L0.145 2.37833C-0.0483333 2.57167 -0.0483333 2.89167 0.145 3.085C0.338333 3.27833 0.658334 3.27833 0.851667 3.085L2.23167 1.705L2.23167 4.665L3.23167 4.665L3.23167 1.705Z"
                    fill="currentColor"
                    fillRule="nonzero"
                    transform="matrix(6.12323e-17,1,-1,6.12323e-17,14.665,5.26834)"
                  />
                  <path
                    opacity="0"
                    transform="matrix(6.12324e-17,-1,1,6.12324e-17,0,16)"
                  />
                </g>
              </g>
            </svg>

            <span className={styled.control__name}>Выйти</span>
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default NavigationMenu;
