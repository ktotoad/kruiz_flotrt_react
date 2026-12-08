"use client";

import { useEffect, useState } from "react";
import { useLocation, NavLink } from '@/shared/lib/router';

import { Navigation } from "./Navigation.jsx";
import { useAuthStore } from "@/shared/store/useAuthStore";
import Burger from "@/widgets/burger/index.js";

const Header = () => {
  const location = useLocation();
  const [home, setHome] = useState(false);
  const [isHomeScrolled, setIsHomeScrolled] = useState(false);
  const [isProfilePage, setIsProfilePage] = useState(false);
  const user = useAuthStore((s) => s.user);
  const loadUser = useAuthStore((s) => s.loadUser);

  const name = user?.profile?.first_name || "Гость";
  const isLongName = name.length >= 8;

  useEffect(() => {
    let currentPath = location.pathname;
    setHome(currentPath === "/home" || currentPath === "/");

    setIsProfilePage(currentPath.startsWith("/profile"));
  }, [location.pathname]);

  useEffect(() => {
    if (!home) {
      setIsHomeScrolled(false);
      return;
    }

    const handleScroll = () => {
      setIsHomeScrolled(window.scrollY > 0);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [home]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // if (home) return;

  return (
    <header className={`header ${home ? "main" : ""} ${home && isHomeScrolled ? "scrolled" : ""}`}>
      <div className="container">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-6">
            <NavLink to="/" aria-label="На главную" className="flex items-center shrink-0">
              <span className={home ? "brand-logo" : "brand-logo brand-logo--on-light"} />
            </NavLink>
            {/* <NavLink
              to="/tours"
              className="hidden lg:inline-flex items-center justify-center text-[15px] font-medium whitespace-nowrap rounded-[20px] px-[30px] py-[20px] text-white shadow-sm transition-opacity duration-200 hover:opacity-95"
              style={{
                background: "#222d75",
              }}
            >
              Каталог туров
            </NavLink> */}
            <a
              href="https://xn----utbjjici.xn--p1ai/"
              className="hidden lg:inline-flex items-center justify-center text-[15px] font-medium whitespace-nowrap rounded-[20px] px-[30px] py-[20px] border border-[#222D75] text-[#222D75] bg-transparent transition-opacity duration-200 hover:opacity-80"
            >
              Вернуться на сайт Флот РТ
            </a>
            {/* навигация */}
            <Navigation isHome={home} />
          </div>



          {/* Телефон и Кнопка */}
          <div className="flex items-center gap-6">

            {/* <NavLink
              to="/profile/checkout"
              className={`text-[15px] whitespace-nowrap transition-colors duration-200 ${
                home ? 'text-white hover:text-white/80' : 'text-[#27314A] hover:text-gray-900'
              }`}
            >
              Оформление
            </NavLink> */}
            {user ? (
              <NavLink
                to="/profile/personal"
                className={`flex flex-row justify-center items-center gap-[13px] h-[52px] px-[16px] py-[12px] rounded-[18px] text-[14px] leading-[120%] transition-colors duration-200 ${home
                  ? "bg-white hover:bg-[#303b45] hover:text-[#fff] text-[#212A33]"
                  : isProfilePage
                    ? "bg-[#303b45] text-white"
                    : "bg-[#F3F7FA] hover:bg-[#303b45] hover:text-[#fff]"
                  }`}
              >
                <div className="flex flex-row justify-center items-center h-[30px] w-[30px] bg-[#cbcbcb5c] rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20"
                    width="20"
                    viewBox="0 0 640 640"
                  >
                    <path
                      fill="currentColor"
                      d="M240 192C240 147.8 275.8 112 320 112C364.2 112 400 147.8 400 192C400 236.2 364.2 272 320 272C275.8 272 240 236.2 240 192zM448 192C448 121.3 390.7 64 320 64C249.3 64 192 121.3 192 192C192 262.7 249.3 320 320 320C390.7 320 448 262.7 448 192zM144 544C144 473.3 201.3 416 272 416L368 416C438.7 416 496 473.3 496 544L496 552C496 565.3 506.7 576 520 576C533.3 576 544 565.3 544 552L544 544C544 446.8 465.2 368 368 368L272 368C174.8 368 96 446.8 96 544L96 552C96 565.3 106.7 576 120 576C133.3 576 144 565.3 144 552L144 544z"
                    />
                  </svg>
                </div>
                {/* {user?.profile?.first_name || "Гость"} */}
                <div className="nameWrapper">
                  {isLongName ? (
                    <div className="marquee">
                      <span>{name}</span>
                      <span>{name}</span>
                    </div>
                  ) : (
                    <span>{name}</span>
                  )}
                </div>
              </NavLink>
            ) : (
              <NavLink
                to="/login"
                className={`flex flex-row justify-center items-center gap-[13px] h-[52px] px-[16px] py-[12px] rounded-[18px] text-[16px] leading-[120%] transition-colors duration-200 ${home
                  ? "bg-white hover:bg-white/90 text-[#212A33]"
                  : "bg-[#F3F7FA] hover:bg-[#E8EDF2] text-[#212A33]"
                  }`}
              >
                Войти
              </NavLink>
            )}
            <Burger isHome={home} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
