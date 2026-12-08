"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useFAQ } from '@/shared/api/hooks/useFAQ';
import Questions from '@/pages/profile/ui/Questions'
import './FAQPage.css';

const FAQItem = ({ item, isOpen, onToggle }) => {
    const answerRef = useRef(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        if (answerRef.current) {
            if (isOpen) {
                // Use requestAnimationFrame to ensure DOM is ready
                requestAnimationFrame(() => {
                    if (answerRef.current) {
                        const scrollHeight = answerRef.current.scrollHeight;
                        setHeight(scrollHeight);
                    }
                });
            } else {
                // Set to 0 when closing
                setHeight(0);
            }
        }
    }, [isOpen, item.text_html]);

    return (
        <div className={`faq__item ${isOpen ? 'faq__item--open' : ''}`}>
            <div 
                className="faq__question"
                onClick={onToggle}
            >
                <h3 className="faq__question-text">{item.title}</h3>
                <span className="faq__icon">
                    {isOpen ? '−' : '+'}
                </span>
            </div>
            {item.text_html && (
                <div 
                    ref={answerRef}
                    className={`faq__answer ${isOpen ? 'faq__answer--open' : ''}`}
                    style={{ maxHeight: `${height}px` }}
                    dangerouslySetInnerHTML={{ __html: item.text_html }}
                />
            )}
        </div>
    );
};

const FAQPage = () => {
    const { data, isLoading, error } = useFAQ();
    const [openItems, setOpenItems] = useState(new Set());

    const toggleItem = (id) => {
        const newOpenItems = new Set(openItems);
        if (newOpenItems.has(id)) {
            newOpenItems.delete(id);
        } else {
            newOpenItems.add(id);
        }
        setOpenItems(newOpenItems);
    };

    // Обработка данных FAQ
    const faqItems = data?.results || [];

    return (
        <main id="page" className="page">
            <section className="page__faq faq">
                <div className="faq__container container">
                    {/* <div className="faq__header">
                        <h1 className="faq__title title">Часто задаваемые вопросы</h1>
                    </div>

                    {isLoading ? (
                        <div className="faq__loading" style={{ textAlign: 'center', padding: '40px' }}>
                            Загрузка вопросов...
                        </div>
                    ) : error ? (
                        <div className="faq__error" style={{ textAlign: 'center', padding: '40px', color: 'red' }}>
                            Ошибка загрузки вопросов: {error.message}
                        </div>
                    ) : faqItems.length === 0 ? (
                        <div className="faq__empty" style={{ textAlign: 'center', padding: '40px' }}>
                            Вопросов пока нет
                        </div>
                    ) : (
                        <div className="faq__list">
                            {faqItems.map((item) => (
                                <FAQItem
                                    key={item.id}
                                    item={item}
                                    isOpen={openItems.has(item.id)}
                                    onToggle={() => toggleItem(item.id)}
                                />
                            ))}
                        </div>
                    )} */}
                    <Questions/>
                </div>
            </section>
        </main>
    );
};

export default FAQPage;
