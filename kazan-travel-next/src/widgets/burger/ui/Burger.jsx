"use client";

import React, { useState, useEffect, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { NavLink } from '@/shared/lib/router';
import { menuItems, icons, currencies } from "@/widgets/header/model/dataNav";
const Burger = ({ isHome = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useMediaQuery({ maxWidth: 992 });

  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("RUB");
  const currencyDropdownRef = useRef(null);

  useEffect(() => {
    console.log("BurgerHome: ", isHome);
  }, [isHome]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        currencyDropdownRef.current &&
        !currencyDropdownRef.current.contains(event.target)
      ) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Запрет скролла body
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isMobile) return null;

  return (
    <>
      {/* Кнопка бургера */}
      <button
        className="p-2 focus:outline-none z-[110] relative"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
      >
        <div className="w-8 h-8 flex flex-col justify-center items-center gap-1.5">
          <span
            className={`block w-6 h-0.5 rounded-full transition-all duration-300 ease-in-out ${isOpen
              ? "rotate-45 translate-y-2 bg-gray-800" // крестик всегда тёмный
              : isHome
                ? "bg-white" // бургер белый на главной
                : "bg-gray-800" // бургер тёмный на остальных
              }`}
          />
          <span
            className={`block w-6 h-0.5 rounded-full transition-all duration-300 ease-in-out ${isOpen
              ? "opacity-0 scale-0 bg-gray-800"
              : isHome
                ? "bg-white"
                : "bg-gray-800"
              }`}
          />
          <span
            className={`block w-6 h-0.5 rounded-full transition-all duration-300 ease-in-out ${isOpen
              ? "-rotate-45 -translate-y-2 bg-gray-800" // крестик всегда тёмный
              : isHome
                ? "bg-white"
                : "bg-gray-800"
              }`}
          />
        </div>
      </button>

      {/* Модалка меню */}
      <div
        className={`fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm transition-opacity duration-500 background-white ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
      >
        <div
          className={`fixed top-0 right-0 h-[100dvh] w-[100dvw] overflow-y-auto overscroll-contain bg-white shadow-2xl transform transition-transform duration-500 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
            } burger-menu-content`}
        >
          <div className="flex items-center px-6 pb-4 mt-6 border-b border-gray-200">
            <NavLink
              to="/"
              aria-label="На главную"
              className="flex items-center"
              onClick={() => setIsOpen(false)}
            >
              <span className="brand-logo brand-logo--on-light" />
            </NavLink>
          </div>

          {/* Навигация */}
          <nav className="flex flex-col p-6 pb-12 space-y-6 mt-10 text-lg font-medium text-gray-800">
            {menuItems.map((item, index) => {
              if (item.isCurrency) {
                return (
                  <div
                    key={index}
                    className="relative flex items-center"
                    ref={currencyDropdownRef}
                  >
                    <button
                      onClick={() =>
                        setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)
                      }
                      className={`w-[100px] group text-lg font-medium text-gray-500 transition-colors flex items-center  `}
                      aria-label="Выбрать валюту"
                    >
                      {React.createElement(icons.currency, {
                        size: 20,
                        className: `mr-2 transition-colors`,
                      })}
                      {selectedCurrency}
                    </button>

                    {/* Выпадающее меню */}
                    <div
                      className={`absolute top-full mt-1 border border-gray-200 rounded-md shadow-lg z-10 w-20 transition-all duration-300 ${isCurrencyDropdownOpen
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-95 pointer-events-none"
                        }`}
                      style={{ backgroundColor: "white" }}
                    >
                      {currencies.map((currency) => (
                        <button
                          key={currency}
                          onClick={() => {
                            setSelectedCurrency(currency);
                            setIsCurrencyDropdownOpen(false);
                          }}
                          className="block w-full px-4 py-2 text-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                        >
                          {currency}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <NavLink
                  key={index}
                  to={item.src || "#"}
                  className={({ isActive }) =>
                    `group text-lg transition-all duration-200 flex items-center font-medium ${index === 0 ? "text-[#EB5F0A]" : "text-gray-500 hover:text-gray-700"} ${isActive && index !== 0 ? (index !== 0 ? "" : index !== 0 ? "text-gray-700" : "") : ""} ${index === 0 ? "text-[#EB5F0A]" : ""}`
                  }
                  onClick={() => {
                    setIsOpen(false);
                  }}
                >
                  {item.icon && (
                    <span className="mr-2">
                      {React.createElement(icons[item.icon], {
                        size: 20,
                        className:
                          "text-gray-400 group-hover:text-gray-700 transition-all duration-200",
                      })}
                    </span>
                  )}
                  {item.label}
                </NavLink>
              );
            })}

            <a
              href="https://xn----utbjjici.xn--p1ai/"
              className="inline-flex items-center justify-center text-[15px] font-medium whitespace-nowrap rounded-[20px] px-5 py-3 border border-[#222D75] text-[#222D75] bg-transparent"
              onClick={() => setIsOpen(false)}
            >
              Вернуться на сайт Флот РТ
            </a>
            {/* Телефон */}
            <a
              href="tel:89625496901"
              className="flex items-center gap-3 py-3  text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              8 962 549-69-01
            </a>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Burger;
