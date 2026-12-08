"use client";

// src/ui/Reviews/Reviews.jsx
import React, { useState } from 'react';

 {/* тут апишку юзать */}
const ALL_REVIEWS = [
  {
    id: 1,
    author: 'Андрей М.',
    date: '27 авг 2025',
    roomType: 'Стандарт двухместный номер',
    rating: 8,
    text: 'Очень красивые, удобные номера, приветливый персонал ❤️, всегда идут навстречу пожеланиям гостей! Иногда после уборки номера ковер не был убран, но в целом все отлично! 🔥',
    isPositive: true,
  },
  {
    id: 2,
    author: 'Виктория А.',
    date: '27 авг 2025',
    roomType: 'Стандарт двухместный номер',
    rating: 9,
    text: 'Классный интерьер. В центре города, возле метро. Все качественно!',
    isPositive: true,
  },
  {
    id: 3,
    author: 'Иван К.',
    date: '15 сен 2025',
    roomType: 'Стандарт двухместный номер',
    rating: 5,
    text: 'Останавливаемся не в первый раз, доброжелательный персонал, чистые номера. Останавливались в ноября, в номере очень жарко, кондиционер включить нельзя, приходилось открывать окно, повезло что оно выходило во внутренний двор, так как со стороны дороги очень шумно',
    isPositive: false,
  },
  {
    id: 4,
    author: 'Мария С.',
    date: '3 окт 2025',
    roomType: 'Люкс',
    rating: 10,
    text: 'Просто восторг! Вид из окна, тишина, обслуживание на высшем уровне. Обязательно вернёмся!',
    isPositive: true,
  },
  {
    id: 5,
    author: 'Дмитрий П.',
    date: '12 окт 2025',
    roomType: 'Стандарт одноместный',
    rating: 4,
    text: 'Номер маленький, Wi-Fi слабый, но расположение отличное. Для одного человека — нормально.',
    isPositive: false,
  },
  {
    id: 6,
    author: 'Елена В.',
    date: '20 окт 2025',
    roomType: 'Семейный номер',
    rating: 9,
    text: 'Отличное место для семьи! Детям понравился завтрак, персонал помог с коляской.',
    isPositive: true,
  },
];

const Reviews = () => {
  const [reviews, setReviews] = useState(ALL_REVIEWS.slice(0, 3));
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    if (loading || reviews.length >= ALL_REVIEWS.length) return;

    setLoading(true);
    setTimeout(() => {
      const nextBatch = ALL_REVIEWS.slice(reviews.length, reviews.length + 3);
      if (nextBatch.length > 0) {
        setReviews((prev) => [...prev, ...nextBatch]);
      }
      setLoading(false);
    }, 600);
  };

  const renderRating = (rating, isPositive) => {
    if (!isPositive) {
      return (
        <div className="rating flex items-center gap-2 px-2 py-1.5 rounded-[10px] bg-[#ADB7C0]">
          <svg viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none">
            <path d="M8.5234 3.79164L8.5234 9.7183C8.5234 9.95164 8.4534 10.1791 8.32507 10.3716L6.73257 12.74C6.48174 13.1191 5.85757 13.3875 5.32674 13.1891C4.75507 12.9966 4.3759 12.355 4.4984 11.7833L4.80174 9.8758C4.82507 9.7008 4.7784 9.5433 4.67924 9.4208C4.58007 9.30997 4.43424 9.23997 4.27674 9.23997L1.87924 9.23997C1.4184 9.23997 1.02174 9.0533 0.788404 8.72664C0.566738 8.41164 0.525904 8.0033 0.671738 7.58914L2.10674 3.21997C2.28757 2.49664 3.07507 1.90747 3.85674 1.90747L6.13174 1.90747C6.52257 1.90747 7.0709 2.04164 7.32174 2.29247L8.0684 2.86997C8.35424 3.09164 8.5234 3.42997 8.5234 3.79164Z" fill="#FFFFFF" />
            <path d="M10.3771 10.8558L10.978 10.8558C11.8821 10.8558 12.2496 10.5058 12.2496 9.64248L12.2496 3.77998C12.2496 2.91665 11.8821 2.56665 10.978 2.56665L10.3771 2.56665C9.47297 2.56665 9.10547 2.91665 9.10547 3.77998L9.10547 9.64832C9.10547 10.5058 9.47297 10.8558 10.3771 10.8558Z" fill="#FFFFFF" />
          </svg>
          <span className="rating__value text-white text-[14px] font-medium leading-[120%]">
            {rating}
          </span>
        </div>
      );
    }

    return (
      <div className="rating flex items-center gap-2 px-2 py-1.5 rounded-[10px] bg-gradient-to-br from-[#71D766] to-[#53B948]">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5.47754 10.2024V4.27576C5.47754 4.04242 5.54754 3.81492 5.67587 3.62242L7.26837 1.25409C7.51921 0.874924 8.14337 0.606591 8.67421 0.804924C9.24587 0.997424 9.62504 1.63909 9.50254 2.21076L9.19921 4.11826C9.17587 4.29326 9.22254 4.45076 9.32171 4.57326C9.42087 4.68409 9.56671 4.75409 9.72421 4.75409H12.1217C12.5825 4.75409 12.9792 4.94076 13.2125 5.26742C13.4342 5.58242 13.475 5.99076 13.3292 6.40492L11.8942 10.7741C11.7134 11.4974 10.9259 12.0866 10.1442 12.0866H7.86921C7.47837 12.0866 6.93004 11.9524 6.67921 11.7016L5.93254 11.1241C5.64671 10.9083 5.47754 10.5641 5.47754 10.2024Z" fill="#F3F7FA" />
          <path d="M3.6225 3.13818H3.02167C2.1175 3.13818 1.75 3.48818 1.75 4.35152V10.2199C1.75 11.0832 2.1175 11.4332 3.02167 11.4332H3.6225C4.52667 11.4332 4.89417 11.0832 4.89417 10.2199V4.35152C4.89417 3.48818 4.52667 3.13818 3.6225 3.13818Z" fill="#F3F7FA" />
        </svg>
        <span className="rating__value text-[#F3F7FA] text-[14px] font-medium leading-[120%]">
          {rating}
        </span>
      </div>
    );
  };

  return (
    <div className="reviews flex flex-col p-[30px] border border-[#E8EDF2] rounded-[40px] bg-transparent mb-7">
      <div className="reviews__header flex flex-wrap justify-between items-center gap-5 px-5 mb-7">
        <h3 className="reviews__title text-[#212A33] text-[26px] font-extrabold leading-[120%]">
          <span>Отзывы гостей</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>{ALL_REVIEWS.length}</span>
        </h3>
        <p className="reviews__mark text-[#212A33] text-[26px] font-extrabold leading-[120%]">
          Оценка 8,5
        </p>
      </div>

      {/*  отзывы */}
      <ul className="reviews__list flex flex-col gap-2.5">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="reviews__item w-full animate-fade-in-up"
            style={{ animationDelay: `${(review.id - 1) * 50}ms` }}
          >
            <article className="review flex flex-col gap-6 rounded-[22px] bg-[#F3F7FA] p-5 transition-colors duration-200 hover:bg-[#EDF1F4]">
              <div className="review__head flex flex-wrap justify-between items-center gap-5">
                <div className="review__info flex flex-col gap-2">
                  <h4 className="review__author text-[#212A33] text-[18px] font-medium leading-[120%]">
                    {review.author}
                  </h4>
                  <div className="review__details flex flex-wrap items-center gap-1 text-[#ADB7C0] text-[12px] font-medium leading-[120%]">
                    <span>{review.date}</span>
                    <span aria-hidden="true">•</span>
                    <span>{review.roomType}</span>
                  </div>
                </div>

                {renderRating(review.rating, review.isPositive)}
              </div>

              <div className="review__body w-full">
                <p className="review__description text-[#212A33] text-[16px] font-medium leading-[140%]">
                  {review.text}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {/* кнопочка */}
      <button
        onClick={loadMore}
        disabled={loading || reviews.length >= ALL_REVIEWS.length}
        className={`reviews__more mt-7 w-max flex items-center h-10 px-4 py-3 rounded-[16px] text-[14px] font-medium transition-colors duration-200 ${
          loading || reviews.length >= ALL_REVIEWS.length
            ? 'bg-[#E8EDF2] text-[#ADB7C0] cursor-not-allowed'
            : 'bg-[#F3F7FA] text-[#212A33] hover:bg-[#E8EDF2]'
        }`}
      >
        {loading ? 'Загрузка...' : 'Загрузить больше отзывов'}
      </button>
    </div>
  );
};

export default Reviews;