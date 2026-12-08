"use client";

import React from 'react';

const Popular = () => {
    return (
        <section className="page__popular popular">
            <div className="popular__container container">
                <div className="popular__header">
                    <h2 className="popular__title title">Популярные направления из Казани</h2>
                </div>
                <div className="popular__wrap">
                    <div className="popular__items">
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/01.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Екатеринбург</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">8245</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/02.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Калининград</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">8245</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/03.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Красноярск</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/04.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Муром</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/05.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Псков</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/06.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Ростов-на-Дону</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/07.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Новосибирск</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">8245</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/08.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Кострома</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">8245</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/09.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Мурманск</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/10.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Петрозаводск</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/11.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Пятигорск</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                        <a href="./detail.html" className="popular__item item-popular">
                            <div className="item-popular__image">
                                <img src="assets/img/popular/12.jpg" alt=""/>
                            </div>
                            <div className="item-popular__text-block">
                                <h3 className="item-popular__title title-s">Рязань</h3>
                                <p className="item-popular__text text-m">от <span className="js_price">7230</span> ₽</p>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Popular;