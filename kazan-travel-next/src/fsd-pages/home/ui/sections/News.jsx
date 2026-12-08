"use client";

import React from 'react';
import { NewsSlider } from '@/widgets/news-swiper/index.js';
import { useNewsFilterStore } from '@/widgets/news-swiper/model/useNewsFilterStore.js';
import { useCategories } from '@/shared/api/hooks/useNews';
import { Spinner } from '@/widgets/loader';

const News = () => {
    const { activeCategory, setActiveCategory } = useNewsFilterStore();
    const { data: categoriesData, isLoading: categoriesLoading } = useCategories();

    const handleFilterClick = (category) => {
        setActiveCategory(category);
    };
    // categoriesData уже массив благодаря обработке в API клиенте
    let categories = [];
    if (categoriesData) {
        categories = categoriesData.results || [];
    }

    return (
        <section id="swiperNewsBody" className="page__news news">
            <div className="news__container container">
                <div className="news__header">
                    <h2 className="news__title title">База знаний путешественников</h2>
                    <h3 className="news__subtitle subtitle">Вечнозеленые материалы о том, как подготовиться к поездке или вести себя в ней</h3>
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

                <NewsSlider />
            </div>
        </section>
    );
};

export default News;