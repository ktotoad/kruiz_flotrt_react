import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNewsDetail } from '@/shared/api/hooks/useNews';
import './NewsDetail.css';

/**
 * Форматирует дату в формат "29 авг 2025"
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const months = [
    'янв', 'фев', 'мар', 'апр', 'май', 'июн',
    'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'
  ];
  
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  
  return `${day} ${month} ${year}`;
};

/**
 * Вычисляет время чтения (примерно 200 слов в минуту)
 */
const calculateReadingTime = (htmlContent) => {
  if (!htmlContent) return 1;
  
  // Удаляем HTML теги и считаем слова
  const text = htmlContent.replace(/<[^>]*>/g, ' ').trim();
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const minutes = Math.max(1, Math.ceil(words.length / 200));
  
  return minutes;
};

const NewsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: news, isLoading, error } = useNewsDetail(parseInt(id), !!id);

  if (isLoading) {
    return (
      <main className="page page--news-detail">
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <p>Загрузка новости...</p>
        </div>
      </main>
    );
  }

  if (error || !news) {
    return (
      <main className="page page--news-detail">
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <p>Ошибка загрузки новости или новость не найдена</p>
          <button onClick={() => navigate('/')} style={{ marginTop: '20px' }}>
            Вернуться на главную
          </button>
        </div>
      </main>
    );
  }

  const imageUrl = news.photo_url || news.photo || '';
  const contentHtml = news.content_html || news.content_blocks || '';
  const categoryName = news.category?.name || 'Новость';
  const readingTime = calculateReadingTime(contentHtml);

  return (
    <main className="page page--news-detail">
      <div className="news-detail">
        <div className="container">
          {/* Заголовок страницы */}
          <div className="news-detail__header">
            <h1 className="news-detail__title">{news.title}</h1>
          </div>

          {/* Основное изображение */}
          {imageUrl && (
            <div className="news-detail__image">
              <img src={imageUrl} alt={news.title} />
            </div>
          )}

          {/* Мета-информация и действия */}
          <div className="news-detail__meta">
            <div className="news-detail__meta-left">
              <button className="news-detail__button news-detail__button--discuss">
                Обсудить
              </button>
              <button className="news-detail__button news-detail__button--category">
                {categoryName}
              </button>
            </div>
            <div className="news-detail__meta-right">
              <span className="news-detail__reading-time">- {readingTime} мин чтения</span>
              <button className="news-detail__notify">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 0C6.34 0 5 1.34 5 3V4H3C2.45 4 2 4.45 2 5V13C2 13.55 2.45 14 3 14H13C13.55 14 14 13.55 14 13V5C14 4.45 13.55 4 13 4H11V3C11 1.34 9.66 0 8 0ZM8 1C9.1 1 10 1.9 10 3V4H6V3C6 1.9 6.9 1 8 1ZM3 5H13V13H3V5Z" fill="currentColor"/>
                </svg>
                Оповестить меня
              </button>
            </div>
          </div>

          {/* Превью описание */}
          {news.preview_description && (
            <div className="news-detail__preview">
              <p>{news.preview_description}</p>
            </div>
          )}

          {/* Основной контент из CKEditor */}
          {contentHtml && (
            <div 
              className="news-detail__content"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          )}

          {/* Дата публикации */}
          <div className="news-detail__footer">
            <span className="news-detail__date">{formatDate(news.date)}</span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NewsDetail;
