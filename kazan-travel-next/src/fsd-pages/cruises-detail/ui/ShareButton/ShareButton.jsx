"use client";

import React, { useState, useRef, useEffect } from "react";
import { useClickOutside } from "@/shared/ui/hooks/useClickOutside";

const ShareButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef(null);

  // Закрытие по клику вне
  useClickOutside(dropdownRef, () => setIsOpen(false));

  // Текущий URL страницы
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // убираем "Скопировано" через 2 сек
    } catch (err) {
      console.error("Не удалось скопировать:", err);
    }
  };

  const shareToTelegram = () => {
    const text = encodeURIComponent(`Смотри, какой крутой тур! ${currentUrl}`);
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${text}`,
      "_blank",
    );
    setIsOpen(false);
  };

  const shareToVK = () => {
    const url = encodeURIComponent(currentUrl);
    window.open(`https://vk.com/share.php?url=${url}`, "_blank");
    setIsOpen(false);
  };

  return (
    <div className="share-button-wrapper relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="share-button flex items-center gap-2 cursor-pointer group transition-all duration-200"
        aria-label="Поделиться"
        aria-expanded={isOpen}
      >
        {/* Иконка */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          className="transition-colors duration-200 group-hover:stroke-[#212A33] stroke-[#ADB7C0]"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        >
          <path d="M10.96 5.93333C13.36 6.14 14.34 7.37333 14.34 10.0733L14.34 10.16C14.34 13.14 13.1467 14.3333 10.1667 14.3333L5.82665 14.3333C2.84665 14.3333 1.65332 13.14 1.65332 10.16L1.65332 10.0733C1.65332 7.39333 2.61999 6.16 4.97999 5.94" />
          <path d="M7.58667 0L0 0" transform="matrix(0,1,-1,0,8,1.74666)" />
          <path d="M10.2333 3.23333L7.99994 1L5.7666 3.23333" />
        </svg>

        <span className="text-[12px] font-medium leading-[120%] transition-colors duration-200 text-[#ADB7C0] group-hover:text-[#212A33]">
          Поделиться
        </span>
      </button>

      {/* Всплывашка */}
      {isOpen && (
        <div className="share-dropdown absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 bg-white rounded-2xl shadow-lg border border-[#e8edf2] z-50 overflow-hidden animate-fade-in">
          <ul className="py-2">
            {/* Копировать ссылку */}
            <li>
              <button
                onClick={handleCopy}
                className="text-[12px] font-bold w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f3f7fa] transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20px"
                  viewBox="0 -960 960 960"
                  width="20px"
                  fill="#e3e3e3"
                >
                  <path d="M360-240q-29.7 0-50.85-21.15Q288-282.3 288-312v-480q0-29.7 21.15-50.85Q330.3-864 360-864h384q29.7 0 50.85 21.15Q816-821.7 816-792v480q0 29.7-21.15 50.85Q773.7-240 744-240H360Zm0-72h384v-480H360v480ZM216-96q-29.7 0-50.85-21.15Q144-138.3 144-168v-552h72v552h456v72H216Zm144-216v-480 480Z" />
                </svg>
                <span className="text-[#212A33] font-medium">
                  {copied ? "Ссылка скопирована!" : "Скопировать ссылку"}
                </span>
              </button>
            </li>

            {/* Telegram */}
            <li>
              <button
                onClick={shareToTelegram}
                className="text-[12px] font-bold w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f3f7fa] transition-colors text-left"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g clip-path="url(#clip0_863_17410)">
                    <path
                      d="M8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0ZM11.2705 4.81641C10.9696 4.82182 10.507 4.98252 8.28613 5.90625C7.50784 6.22998 5.95274 6.90016 3.62109 7.91602C3.24268 8.06653 3.04454 8.21344 3.02637 8.35742C2.99169 8.634 3.38963 8.71996 3.89062 8.88281C4.29894 9.01554 4.84806 9.17145 5.13379 9.17773C5.39289 9.18333 5.68268 9.07568 6.00195 8.85645C8.17814 7.38746 9.30296 6.64468 9.37598 6.62695C9.4258 6.61565 9.49522 6.601 9.54199 6.64258C9.58863 6.68418 9.58405 6.76308 9.5791 6.78418C9.53836 6.95399 7.49277 8.81518 7.375 8.9375C6.92492 9.40496 6.41268 9.69056 7.20215 10.2109C7.88548 10.6612 8.28344 10.9488 8.9873 11.4102C9.43723 11.7051 9.79037 12.0554 10.2549 12.0127C10.4686 11.993 10.6896 11.7918 10.8018 11.1924C11.0668 9.77558 11.5876 6.70542 11.708 5.44043C11.7185 5.32975 11.705 5.1883 11.6943 5.12598C11.6837 5.06376 11.6618 4.97484 11.5811 4.90918C11.4852 4.8314 11.3367 4.81524 11.2705 4.81641Z"
                      fill="rgb(38, 165, 228)"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_863_17410">
                      <rect width="16" height="16" fill="rgb(38, 165, 228)" />
                    </clipPath>
                  </defs>
                </svg>
                <span className="text-[#212A33] font-medium">
                  Поделиться в Telegram
                </span>
              </button>
            </li>

            {/* VK */}
            <li>
              <button
                onClick={shareToVK}
                className="text-[12px] font-bold w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f3f7fa] transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 101 100"
                  fill="none"
                >
                  <g clip-path="url(#clip0_2_40)">
                    <path
                      d="M0.5 48C0.5 25.3726 0.5 14.0589 7.52944 7.02944C14.5589 0 25.8726 0 48.5 0H52.5C75.1274 0 86.4411 0 93.4706 7.02944C100.5 14.0589 100.5 25.3726 100.5 48V52C100.5 74.6274 100.5 85.9411 93.4706 92.9706C86.4411 100 75.1274 100 52.5 100H48.5C25.8726 100 14.5589 100 7.52944 92.9706C0.5 85.9411 0.5 74.6274 0.5 52V48Z"
                      fill="#0077FF"
                    />
                    <path
                      d="M53.7085 72.042C30.9168 72.042 17.9169 56.417 17.3752 30.417H28.7919C29.1669 49.5003 37.5834 57.5836 44.25 59.2503V30.417H55.0004V46.8752C61.5837 46.1669 68.4995 38.667 70.8329 30.417H81.5832C79.7915 40.5837 72.2915 48.0836 66.9582 51.1669C72.2915 53.6669 80.8336 60.2086 84.0836 72.042H72.2499C69.7082 64.1253 63.3754 58.0003 55.0004 57.1669V72.042H53.7085Z"
                      fill="white"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_2_40">
                      <rect
                        width="100"
                        height="100"
                        fill="white"
                        transform="translate(0.5)"
                      />
                    </clipPath>
                  </defs>
                </svg>
                <span className="text-[#212A33] font-medium">
                  Поделиться в VK
                </span>
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ShareButton;
