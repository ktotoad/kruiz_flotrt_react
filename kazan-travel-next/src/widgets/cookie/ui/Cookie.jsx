"use client";

import React, { useState, useEffect } from "react";
import { Link } from '@/shared/lib/router';
import styled from "./Cookie.module.css";

const COOKIE_CONSENT_KEY = 'cookieAccepted';

const Cookie = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Проверяем согласие в localStorage при монтировании
  useEffect(() => {
    const hasConsented = localStorage.getItem(COOKIE_CONSENT_KEY) === 'true';
    if (hasConsented) {
      // Если согласие уже дано — не рендерим компонент
      return;
    }

    // Показываем через 3 секунды, если согласия нет
    const timer = setTimeout(() => {
      setShouldRender(true);
      setTimeout(() => setIsVisible(true), 50);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleAccept = () => {
    // Сохраняем согласие в localStorage
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true');

    // Плавно скрываем
    setIsVisible(false);
    setTimeout(() => setShouldRender(false), 300);
  };

  if (!shouldRender) return null;

  return (
    <article
      className={`${styled.cookie} ${isVisible ? styled.visible : styled.hidden}`}
    >
      <p className={styled.cookie__text}>
        Наш сайт использует cookie. <Link to="/policy" className="!underline">Подробнее</Link>
      </p>

      <button
        className={styled.cookie__button}
        onClick={handleAccept}
        aria-label="Согласиться с использованием cookie"
      >
        Согласен
      </button>
    </article>
  );
};

export default Cookie;