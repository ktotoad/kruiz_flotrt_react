"use client";

import React, { useState, useRef } from 'react';
import { useClickOutside } from '@/shared/ui/hooks/useClickOutside';
import styles from './Questions.module.css';

const QUESTIONS = [
  {
    title: 'Что будет после оплаты тура?',
    text: 'После оплаты вы получите подтверждение на email, ваучер и билеты за 2–3 дня до вылета. Туроператор свяжется с вами для уточнения деталей.',
  },
  {
    title: 'Что будет, если я захочу отменить или изменить условия тура?',
    text: 'Отмена возможна с штрафами в зависимости от количества дней до вылета и политики туроператора. Изменения (даты, отель) — по запросу, с доплатой если нужно. Обратитесь в поддержку.',
  },
  {
    title: 'Что будет после нажатия на кнопку оплаты?',
    text: 'Вы перейдёте на страницу банка для безопасной оплаты. После успешной транзакции тур будет забронирован, и вы получите все документы на email.',
  },
  {
    title: 'Какие документы я получу?',
    text: 'Ваучер на отель, электронные билеты на самолёт, полис медицинской страховки и договор с туроператором. Всё в электронном виде, готово к печати.',
  },
];

const Questions = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const handleToggle = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className={styles.questions}>
      <h2 className={styles.questions__title}>Частые вопросы</h2>
      <ul className={styles.questions__list}>
        {QUESTIONS.map((q, index) => {
          const isActive = activeIndex === index;
          const ref = useRef(null);
          useClickOutside(ref, () => {
            if (isActive) setActiveIndex(null);
          });

          return (
            <li
              key={index}
              ref={ref}
              className={`${styles.question} ${isActive ? styles.active : ''}`}
              onClick={() => handleToggle(index)}
            >
              <div
                className={styles.question__head}

              >
                <h3 className={styles.question__title}>{q.title}</h3>
                <svg
                  className={`${styles.icon} ${isActive ? styles.rotated : ''}`}
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                >
                  <defs>
                    <linearGradient
                      id="paint_linear_7"
                      x1="16.3085575"
                      x2="9.22538757"
                      y1="18.7090149"
                      y2="8.63670444"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#222D75" offset="0" />
                      <stop stopColor="#222D75" offset="1" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M19.9201 8.94995L13.4001 15.47C12.6301 16.24 11.3701 16.24 10.6001 15.47L4.08008 8.94995"
                    stroke="url(#paint_linear_7)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div
                className={`${styles.question__body} ${isActive ? styles.open : ''}`}
              >
                <p className={styles.question__text}>{q.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Questions;