"use client";

import React from 'react';
import { useNewsModalStore } from '@/widgets/news-swiper/model/useNewsModalStore';
import { useClickOutside } from '@/shared/ui/hooks/useClickOutside';
import { useNewsDetail } from '@/shared/api/hooks/useNews';
import { Spinner } from '@/widgets/loader';
import './NewsModal.css';

export const NewsModal = () => {
  const { isOpen, currentSlide, closeModal } = useNewsModalStore();

  const modalRef = React.useRef(null);

  // Загружаем детальную информацию о новости
  const { data: newsDetail, isLoading } = useNewsDetail(
    currentSlide?.id,
    isOpen && !!currentSlide?.id
  );

  useClickOutside(modalRef, () => {
    if (isOpen) closeModal();
  });

  // Закрытие по Esc
  React.useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) closeModal();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, closeModal]);

  if (!isOpen || !currentSlide) return null;

  // Используем детальные данные если они загружены, иначе используем данные из слайда
  const displayData = newsDetail || currentSlide;
  const imageUrl = displayData.photo_url || displayData.img || currentSlide.img;
  const contentHtml = displayData.content_html || displayData.content_blocks || '';
  const categoryName = displayData.category?.name || currentSlide.type || 'Новость';

  return (
    <div className="modal modal--open">
      <div className="modal__overlay" onClick={closeModal}></div>
      <div className="modal__wrapper" ref={modalRef}>
        <button className="modal__close" onClick={closeModal}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        {imageUrl && (
          <img className="modal__img" src={imageUrl} alt={currentSlide.title} />
        )}

        <div className="modal__content">
          <div className="modal__meta">
            <span className="modal__type">{categoryName}</span>
            <span className="modal__date">{currentSlide.date}</span>
          </div>
          <h2 className="modal__title title-l">{currentSlide.title}</h2>
          
          {isLoading ? (
            <div className="modal__text" style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
              <Spinner size="sm" />
            </div>
          ) : (
            <>
              {displayData.preview_description && (
                <p className="modal__text">{displayData.preview_description}</p>
              )}
              
              
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsModal;
