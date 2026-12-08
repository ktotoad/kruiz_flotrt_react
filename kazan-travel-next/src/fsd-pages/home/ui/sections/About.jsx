"use client";

import React from "react";
import "./About.css";
const Percents = "/assets/img/about/percents.svg";
const PersonOne = "/assets/img/about/person1_new.svg";
const PersonTwo = "/assets/img/about/person2_new.svg";
const PersonThree = "/assets/img/about/person3_new.svg";
import {
  PodeliIcon,
  TbankIcon,
  DolyamiIcon,
  SbpIcon,
  SberIcon,
  WalletIcon,
  AccessIcon,
  TicketIcon,
  ProfileIcon,
} from "@/pages/home/ui/icons/icons.jsx";

import styled from './About.module.css'

const About = () => {
  return (
    <section className="page__about about">
      <div className="about__container container">
        <h2 className="news__title title text-center">Наши главные фишки, которые работают на вас</h2>
        <ul className={styled.about__list}>
          <li className={`${styled.about__card} ${styled.card}`}>
            <div className={styled.card__imageWrapper}>
              <img className={styled.card__image} src={Percents} alt="" />
            </div>
            <h3 className={styled.card__title}>
              Про бонусы
            </h3>
            <div className={styled.card__text}>
              Выбирайте свое лучшее путешествие
              и платите частями без переплат
            </div>
            {/* <ul className={styled.card__bankList}>
              <li className={styled.card__bank}>
                <PodeliIcon />
              </li>
              <li className={styled.card__bank}>
                <TbankIcon />
              </li>
              <li className={styled.card__bank}>
                <DolyamiIcon />
              </li>
              <li className={styled.card__bank}>
                <SbpIcon />
              </li>
              <li className={styled.card__bank}>
                <SberIcon />
              </li>
            </ul> */}
            <button className={styled.card__button}>Подробнее о бонусах</button>
          </li>
          <li className={`${styled.about__card} ${styled.card}`}>
            <div className={styled.card__imageWrapper}>
              <img className={styled.card__imagePerson} src={PersonOne} alt="" />
              <img className={styled.card__imagePerson} src={PersonTwo} alt="" />
              <img className={styled.card__imagePerson} src={PersonThree} alt="" />
            </div>
            <h3 className={styled.card__title}>
              Живой менеджер поддержки с вами на связи 24/7
            </h3>
            <div className={styled.card__text}>
              Поможем подобрать и найти лучший вариант, ответим на любые ваши вопросы
            </div>
            <button className={styled.card__button}>Чат поддержки</button>
          </li>
          <li className={`${styled.about__card} ${styled.card}`}>
            <ul className={styled.card__advantages}>
              <li className={styled.card__advantage}>
                <WalletIcon />
                <div className={styled.card__text}>Цена известна сразу, без наценок и без комиссий</div>
              </li>
              <li className={styled.card__advantage}>
                <AccessIcon />
                <div className={styled.card__text}>Получаете доступ к глобальной базе всех билетов и сравнивайте</div>
              </li>
              <li className={styled.card__advantage}>
                <TicketIcon />
                <div className={styled.card__text}>Все билеты только от надёжных партнёров и авиакомпаний</div>
              </li>
              <li className={styled.card__advantage}>
                <ProfileIcon />
                <div className={styled.card__text}>Единый личный кабинет для контроля всех ваших путешествий</div>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </section>
  );
};

export default About;
