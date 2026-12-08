"use client";

import React, { useState, useEffect } from 'react';
import styles from './Services.module.css';
import Button from '../Button/Button'

import { useProfileStore } from "@/pages/profile/model/useProfileStore";
import { useCheckoutServices } from "@/pages/profile/model/checkoutServices";
import { useNavigate, useParams } from '@/shared/lib/router';
import { useCheckoutContext } from "@/pages/profile/model/CheckoutContext";
import Loader from "@/widgets/loader";

const ALLOWED_CHECKOUT_STATUSES = ["draft", "request", "unpayed"];

const Services = () => {
  const { nextStep, selectedServices, setSelectedServices, saveCheckoutFormToCache } = useProfileStore();
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { getOrder, patchOrder, basePath } = useCheckoutContext();
  const { services, isLoading, error } = useCheckoutServices();
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');

  /** Редирект на final, если статус заявки не допускает редактирование (оплачен/подтверждён/отменён). */
  useEffect(() => {
    const id = orderId != null ? Number(orderId) : NaN;
    if (!Number.isFinite(id)) return;
    let cancelled = false;
    getOrder(id)
      .then((order) => {
        if (cancelled) return;
        if (!ALLOWED_CHECKOUT_STATUSES.includes(order?.status)) {
          navigate(`${basePath}/${id}/final`, { replace: true });
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [orderId, navigate, getOrder, basePath]);

  /** По клику по услуге: переключаем выбор и сохраняем в заявку (PATCH). */
  const handleServiceClick = async (service) => {
    const current = selectedServices || [];
    const isActive = current.includes(service.id);
    const newList = isActive ? current.filter((id) => id !== service.id) : [...current, service.id];
    setSaveError('');
    setSelectedServices(newList);
    setSavingId(service.id);
    try {
      await patchOrder(orderId, { selected_services: newList });
    } catch (e) {
      setSaveError(e?.message || 'Не удалось сохранить');
      setSelectedServices(current);
    } finally {
      setSavingId(null);
    }
  };

  const handleNext = () => {
    saveCheckoutFormToCache();
    nextStep();
    navigate(`${basePath}/${orderId}/payment`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.services}>
      <h2 className={styles.services__title}>Полезные услуги</h2>
      {error && <p className={styles.services__error} role="alert">{error}</p>}
      {saveError && <p className={styles.services__error} role="alert">{saveError}</p>}
      {isLoading && (
        <div className={styles.services__loading}>
          <Loader variant="inline" />
        </div>
      )}
      <ul className={styles.services__list}>
        {services.map((service) => {
          const isActive = (selectedServices || []).includes(service.id);

          return (
            <li
              key={service.id}
              className={`${styles.service} ${isActive ? styles.active : ''}`}
            >
              <div className={styles.service__wrapper}>
                <h3 className={styles.service__title}>{service.title}</h3>

                <h4 className={styles.service__subtitle}>{service.subtitle}</h4>

                <ul className={styles.service__list}>
                  {(service.list || []).map((item, idx) => (
                    <li key={idx} className={styles.service__el}>
                      {item}
                    </li>
                  ))}
                </ul>

                <p className={styles.services__desc}>{service.desc}</p>

                <button
                  type="button"
                  className={`${styles.services__button} ${isActive ? styles.active : ''}`}
                  onClick={() => handleServiceClick(service)}
                  disabled={savingId === service.id}
                >
                  {savingId === service.id ? (
                    'Сохранение…'
                  ) : isActive ? (
                    <>
                      <svg
                        viewBox="0 0 18 18"
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                      >
                        <path
                          d="M9 0C4.041 0 0 4.041 0 9C0 13.959 4.041 18 9 18C13.959 18 18 13.959 18 9C18 4.041 13.959 0 9 0ZM13.302 6.93L8.199 12.033C8.073 12.159 7.902 12.231 7.722 12.231C7.542 12.231 7.371 12.159 7.245 12.033L4.698 9.486C4.437 9.225 4.437 8.793 4.698 8.532C4.959 8.271 5.391 8.271 5.652 8.532L7.722 10.602L12.348 5.976C12.609 5.715 13.041 5.715 13.302 5.976C13.563 6.237 13.563 6.66 13.302 6.93Z"
                          fill="white"
                        />
                      </svg>
                      Добавлено за {service.price}
                    </>
                  ) : (
                    `Добавить за ${service.price}`
                  )}
                </button>
              </div>

              <img
                src={service.img}
                alt=""
                className={styles.service__img}
              />
            </li>
          );
        })}
      </ul>
      <Button onClick={handleNext}>Сохранить и продолжить</Button>
    </div>
  );
};

export default Services;