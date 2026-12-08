"use client";

import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from '@/shared/lib/router';
import { useNewsFilterStore } from '@/widgets/news-swiper/model/useNewsFilterStore.js';
import { useCategories } from '@/shared/api/hooks/useNews';
import { useNews } from '@/shared/api/hooks/useNews';
import Loader, { Spinner } from '@/widgets/loader';

import './NewsPage.css'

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
 * Получает URL изображения или заглушку
 */
const getImageUrl = (photoUrl) => {
  if (photoUrl) {
    if (photoUrl.startsWith('/')) {
      return photoUrl;
    }
    return photoUrl;
  }
  return '/assets/img/news/default.jpg';
};

const NewsPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { activeCategory, setActiveCategory } = useNewsFilterStore();
    const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
    
    // Получаем текущую страницу из URL параметров
    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    
    // Загружаем новости с пагинацией
    const { data, isLoading, error } = useNews({
        category: activeCategory !== 'all' ? parseInt(activeCategory) : undefined,
        page: currentPage,
    });

    const handleFilterClick = (category) => {
        setActiveCategory(category);
        // Сбрасываем на первую страницу при смене категории
        setSearchParams({ page: '1' });
    };

    const handlePageChange = (page) => {
        setSearchParams({ page: page.toString() });
        // Прокручиваем вверх страницы
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Обработка данных категорий
    let categories = [];
    if (categoriesData) {
        categories = categoriesData.results || [];
    }

    // Обработка данных новостей
    const newsItems = useMemo(() => {
        if (!data?.results) return [];
        
        return data.results.map((news) => ({
            id: news.id,
            category: news.category?.id || null,
            categoryName: news.category?.name || '',
            date: formatDate(news.date),
            title: news.title,
            img: getImageUrl(news.photo_url),
            photo_url: news.photo_url,
            preview_description: news.preview_description,
        }));
    }, [data]);

    const handleNewsClick = (newsId) => {
        navigate(`/news/${newsId}`);
    };

    // Вычисляем информацию о пагинации
    // Django REST Framework возвращает count - общее количество элементов
    // PAGE_SIZE = 20 (из настроек Django)
    const totalPages = data?.count ? Math.ceil(data.count / 20) : 0;
    const hasNextPage = !!data?.next;
    const hasPreviousPage = !!data?.previous;

    // Генерируем массив номеров страниц для отображения
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;
        
        if (totalPages <= maxVisiblePages) {
            // Если страниц мало, показываем все
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Если страниц много, показываем с эллипсами
            if (currentPage <= 3) {
                // В начале
                for (let i = 1; i <= 4; i++) {
                    pages.push(i);
                }
                pages.push('ellipsis');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                // В конце
                pages.push(1);
                pages.push('ellipsis');
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                // В середине
                pages.push(1);
                pages.push('ellipsis');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('ellipsis');
                pages.push(totalPages);
            }
        }
        
        return pages;
    };

    return (
        <main id="page" className="page">
            <section id="swiperNewsBody" className="page__news news">
                <div className="news__container container">
                    <div className="news__header">
                        <h2 className="news__title title">Мы пишем интересное про путешествия</h2>

                        <div className="news__filter filter">
                            <div className="filter-list">
                                <div
                                    data-filter-button="all"
                                    className={`filter-button ${activeCategory === 'all' ? 'active' : ''}`}
                                    onClick={() => handleFilterClick('all')}
                                >
                                    <span>Все</span>
                                </div>
                                {categoriesLoading ? (
                                    <div className="filter-button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 40 }}>
                                        <Spinner size="sm" />
                                    </div>
                                ) : (
                                    categories.map((category) => (
                                        <div
                                            key={category.id}
                                            data-filter-button={category.id}
                                            className={`filter-button ${activeCategory === category.id.toString() ? 'active' : ''}`}
                                            onClick={() => handleFilterClick(category.id.toString())}
                                        >
                                            <span>{category.name}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Сетка новостей */}
                    {isLoading ? (
                        <Loader variant="section" />
                    ) : error ? (
                        <div className="news__error" style={{ textAlign: 'center', padding: '40px', color: 'red' }}>
                            Ошибка загрузки новостей: {error.message}
                        </div>
                    ) : newsItems.length === 0 ? (
                        <div className="news__empty" style={{ textAlign: 'center', padding: '40px' }}>
                            Новостей пока нет
                        </div>
                    ) : (
                        <>
                            <div className="news__grid" >
                                {newsItems.map((news) => (
                                    <div
                                        key={news.id}
                                        className="slider-news__slide"
                                        onClick={() => handleNewsClick(news.id)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="slider-news__body">
                                            <div className="slider-news__text-block">
                                                <div className="slider-news__type">{news.categoryName || 'Новость'}</div>
                                                <div className="slider-news__date">{news.date}</div>
                                            </div>
                                            <h3 className="slider-news__title title-m">{news.title}</h3>
                                            <div className="slider-news__image">
                                                <img src={news.img} alt={news.title} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Пагинация */}
                            {totalPages > 0 && totalPages > 1 && (
                                <div className="news__pagination" style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '10px',
                                    marginTop: '40px',
                                    marginBottom: '40px'
                                }}>
                                    {/* <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={!hasPreviousPage}
                                        style={{
                                            padding: '8px 16px',
                                            border: '1px solid #ddd',
                                            borderRadius: '4px',
                                            backgroundColor: hasPreviousPage ? '#fff' : '#f5f5f5',
                                            cursor: hasPreviousPage ? 'pointer' : 'not-allowed',
                                            color: hasPreviousPage ? '#333' : '#999'
                                        }}
                                    >
                                        Назад
                                    </button> */}

                                    {getPageNumbers().map((page, index) => {
                                        if (page === 'ellipsis') {
                                            return (
                                                <span key={`ellipsis-${index}`} style={{ padding: '0 8px' }}>
                                                    ...
                                                </span>
                                            );
                                        }

                                        return (
                                            <button
                                                key={page}
                                                onClick={() => handlePageChange(page)}
                                                style={{
                                                    padding: '8px 16px',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '4px',
                                                    backgroundColor: currentPage === page ? '#007bff' : '#fff',
                                                    color: currentPage === page ? '#fff' : '#333',
                                                    cursor: 'pointer',
                                                    fontWeight: currentPage === page ? 'bold' : 'normal'
                                                }}
                                            >
                                                {page}
                                            </button>
                                        );
                                    })}

                                    {/* <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={!hasNextPage}
                                        style={{
                                            padding: '8px 16px',
                                            border: '1px solid #ddd',
                                            borderRadius: '4px',
                                            backgroundColor: hasNextPage ? '#fff' : '#f5f5f5',
                                            cursor: hasNextPage ? 'pointer' : 'not-allowed',
                                            color: hasNextPage ? '#333' : '#999'
                                        }}
                                    >
                                        Вперед
                                    </button> */}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>
        </main>
    );
};

export default NewsPage;
