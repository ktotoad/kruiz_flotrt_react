"use client";

import React from "react";
import { Link } from "@/shared/lib/router";
import styles from "./LoyaltyProgram.module.css";

/**
 * Публичная страница «Программа лояльности».
 */
const LoyaltyProgram = () => {
  return (
    <main id="page" className="page">
      <section className={styles.page}>
        <div className="container">
          <header className={styles.header}>
            <h1 className={styles.title}>Программа лояльности Куда.ру</h1>
            <p className={styles.lead}>
              Накапливайте бонусы за бронирования туров и круизов на сайте и
              используйте их при следующих покупках. Программа действует для
              зарегистрированных пользователей.
            </p>
          </header>

          <div className={styles.grid}>
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Как начисляются бонусы</h2>
              <p className={styles.cardText}>
                После успешной оплаты заказа на ваш счёт начисляются бонусные
                баллы в соответствии с условиями акции и типом продукта. Баллы
                отображаются в личном кабинете после подтверждения заказа.
              </p>
            </article>
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Как потратить бонусы</h2>
              <p className={styles.cardText}>
                При оформлении нового тура или круиза вы можете списать часть
                стоимости бонусами, если это предусмотрено на этапе оплаты.
                Нельзя обменять бонусы на наличные — только на услуги сервиса.
              </p>
            </article>
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Участие</h2>
              <p className={styles.cardText}>
                Достаточно создать аккаунт на Куда.ру и оформлять заказы с
                авторизованного профиля. Бонусы привязаны к вашей учётной записи
                и не передаются третьим лицам.
              </p>
            </article>
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Срок действия</h2>
              <p className={styles.cardText}>
                Срок жизни баллов и правила списания уточняйте в актуальной
                версии публичной оферты и на странице заказа. Мы уведомляем о
                значимых изменениях программы на сайте.
              </p>
            </article>
          </div>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Кратко о правилах</h2>
            <ul className={styles.list}>
              <li>Бонусы начисляются за оплаченные заказы, оформленные на сайте.</li>
              <li>Списание возможно только при наличии достаточного баланса.</li>
              <li>Организатор вправе изменить условия программы с публикацией на сайте.</li>
              <li>Вопросы по балансу — через раздел «Поддержка» или в личном кабинете.</li>
            </ul>
          </section>

          <div className={styles.cta}>
            <p className={styles.ctaText}>
              Уже есть аккаунт? Зайдите в профиль и посмотрите баланс бонусов.
              Нет — зарегистрируйтесь, чтобы участвовать в программе.
            </p>
            <Link href="/login" className={styles.linkPrimary}>
              Войти или зарегистрироваться
            </Link>
            <Link href="/profile/personal" className={styles.linkSecondary}>
              Личный кабинет
            </Link>
          </div>

          <p className={styles.note}>
            Точные проценты начисления, лимиты списания и исключения указаны в
            договорных документах при оформлении конкретного тура или круиза. Эта
            страница носит ознакомительный характер.
          </p>
        </div>
      </section>
    </main>
  );
};

export default LoyaltyProgram;
