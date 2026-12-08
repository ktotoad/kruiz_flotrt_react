"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from '@/shared/lib/router';
import styled from "./Personal.module.css";
import PersonalDataForm from "../PersonalDataForm/PersonalDataForm";
import Button from "../Button/Button";
import Agreement from "@/shared/ui/agreement";
import { TourFilterToast } from "@/widgets/toast";

import {
  useProfileStore,
  hasProfileBlockingErrors,
} from "@/pages/profile/model/useProfileStore";
import { useAuthStore } from "@/shared/store/useAuthStore";
import { useCheckoutContext } from "@/pages/profile/model/CheckoutContext";
import {
  fetchSavedPassports,
  createSavedPassport,
} from "@/shared/api/savedPassportsApi";
import { checkPassportRequirements } from "@/shared/api/orderApi";




/** dd.mm.yyyy → YYYY-MM-DD для API. Пустая строка → null. */
const formDateToIso = (formDate) => {
  if (!formDate || typeof formDate !== "string") return null;
  const s = formDate.trim();
  if (!s) return null;
  const parts = s.split(".");
  if (parts.length !== 3) return null;
  const [dd, mm, yyyy] = parts.map((p) => p.trim());
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
};

/** Данные покупателя из формы (formData.buyer) → объект payer для API (OrderPayer). */
const buyerToPayer = (buyer) => {
  if (!buyer) return {};
  return {
    last_name: buyer.lastName?.trim() || "",
    first_name: buyer.firstNameLatin?.trim() || "",
    birth_date: formDateToIso(buyer.birthDate),
    gender: buyer.sex === "female" ? "female" : "male",
    citizenship: (buyer.citizenship || "").toUpperCase().slice(0, 10) || "RU",
    phone: buyer.phone?.trim() || "",
    email: buyer.email?.trim() || "",
    address: buyer.address?.trim() || "",
    passport_series_number: buyer.passportSerial?.trim().replace(/\s/g, "") || "",
    passport_issue_date: formDateToIso(buyer.passportIssueDate),
    passport_valid_until: formDateToIso(buyer.passportExpiryDate),
    passport_issued_by: buyer.passportAuthority?.trim() || "",
  };
};

/** Один турист из формы → объект для API (OrderTraveler). */
const touristToApi = (tourist, index, adultsCount) => {
  if (!tourist) return null;
  return {
    position: index,
    traveler_type: index < adultsCount ? "adult" : "child",
    gender: tourist.sex === "female" ? "female" : "male",
    last_name: tourist.lastName?.trim() || "",
    first_name: tourist.firstNameLatin?.trim() || "",
    birth_date: formDateToIso(tourist.birthDate),
    citizenship: (tourist.citizenship || "").toUpperCase().slice(0, 10) || "RU",
    phone: tourist.phone?.trim() || "",
    email: tourist.email?.trim() || "",
    address: tourist.address?.trim() || "",
    passport_series_number: tourist.passportSerial?.trim().replace(/\s/g, "") || "",
    passport_issue_date: formDateToIso(tourist.passportIssueDate),
    passport_valid_until: formDateToIso(tourist.passportExpiryDate),
    passport_issued_by: tourist.passportAuthority?.trim() || "",
  };
};

/** Список туристов из формы → массив для API. */
const touristsToApi = (tourists, adultsCount) => {
  if (!Array.isArray(tourists)) return [];
  return tourists
    .map((t, i) => touristToApi(t, i, adultsCount))
    .filter(Boolean);
};

/**
 * Автосохранение паспортов: после успешного оформления сохраняем паспорта
 * покупателя и туристов, если таких ещё нет среди сохранённых.
 * Сравнение по passport_series_number (без пробелов).
 */
const autoSavePassports = (formData, adultsCount, existingPassports) => {
  const existingSerials = new Set(
    existingPassports.map((p) => (p.passport_series_number || '').replace(/\s/g, ''))
  );

  const personsToSave = touristsToApi(formData.tourists, adultsCount);

  for (const person of personsToSave) {
    const serial = (person.passport_series_number || '').replace(/\s/g, '');
    if (!serial || existingSerials.has(serial)) continue;

    existingSerials.add(serial);
    createSavedPassport({
      last_name: person.last_name,
      first_name: person.first_name,
      birth_date: person.birth_date,
      gender: person.gender,
      citizenship: person.citizenship,
      phone: person.phone,
      email: person.email,
      address: person.address,
      passport_series_number: serial,
      passport_issue_date: person.passport_issue_date,
      passport_valid_until: person.passport_valid_until,
      passport_issued_by: person.passport_issued_by,
    }).catch(() => {});
  }
};

const PersonalData = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { user } = useAuthStore();
  const { patchOrder, basePath, visitedCountries = [] } = useCheckoutContext();
  const [foreignPassportRequired, setForeignPassportRequired] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [profileValidationToastOpen, setProfileValidationToastOpen] =
    useState(false);
  const [profileValidationMessages, setProfileValidationMessages] = useState(
    [],
  );
  const {
    payment,
    setPayment,
    nextStep,
    validateAllForms,
    errors,
    formData,
    addTourist,
    setBuyerFromProfile,
    tourGuests,
    setTouristsFromGuests,
    saveCheckoutFormToCache,
    patchBuyerErrors,
  } = useProfileStore();

  const adults = tourGuests?.adults ?? 0;
  const children = tourGuests?.children ?? 0;
  const totalGuests = adults + children;

  const [savedPassports, setSavedPassports] = useState([]);

  const loadPassports = useCallback(async () => {
    try {
      const data = await fetchSavedPassports();
      setSavedPassports(Array.isArray(data) ? data : data.results || []);
    } catch {
      /* не блокируем оформление, если паспорта не загрузились */
    }
  }, []);

  useEffect(() => { loadPassports(); }, [loadPassports]);

  const visitedCountriesKey = visitedCountries.join("|");
  useEffect(() => {
    let cancelled = false;
    checkPassportRequirements(visitedCountries)
      .then((res) => {
        if (cancelled) return;
        setForeignPassportRequired(Boolean(res.requires_foreign_passport));
      })
      .catch(() => {
        if (!cancelled) setForeignPassportRequired(false);
      });
    return () => {
      cancelled = true;
    };
  }, [visitedCountriesKey]);

  useEffect(() => {
    if (!profileValidationToastOpen) return;
    if (!hasProfileBlockingErrors(errors)) {
      setProfileValidationToastOpen(false);
      setProfileValidationMessages([]);
    }
  }, [errors, profileValidationToastOpen]);

  /** По умолчанию подставляем данные из профиля пользователя (как на странице «Личные данные»). */
  useEffect(() => {
    if (user?.profile) {
      setBuyerFromProfile(user.profile);
    }
  }, [user?.profile, setBuyerFromProfile]);

  /** Инициализация туристов: по заявке (adults + children) или один турист по умолчанию. */
  useEffect(() => {
    if (totalGuests > 0) {
      setTouristsFromGuests();
    } else if (formData.tourists.length === 0) {
      addTourist();
    }
  }, [totalGuests, setTouristsFromGuests, addTourist, formData.tourists.length]);

  const handleNext = async () => {
    const { isValid, firstErrorField, messages } = validateAllForms({
      foreignPassportRequired,
    });

    if (!isValid) {
      setProfileValidationMessages(messages || []);
      setProfileValidationToastOpen(true);

      // ← Самое важное: скроллим к первому полю с ошибкой
      if (firstErrorField) {
        const [type, ...rest] = firstErrorField.split("-");

        let selector = "";

        if (type === "buyer") {
          const fieldName = rest.join("-");
          selector = `[data-field="buyer-${fieldName}"]`;
        } else if (type === "tourist") {
          const [index, ...fieldParts] = rest;
          const field = fieldParts.join("-");
          selector = `[data-field="tourist-${index}-${field}"]`;
        }

        const errorElement = document.querySelector(selector);

        if (errorElement) {
          errorElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center', // центрируем поле в экране
          });

          // Можно дополнительно подсветить поле на 2–3 секунды
          errorElement.classList.add('error-highlight');
          setTimeout(() => {
            errorElement.classList.remove('error-highlight');
          }, 2500);
        }
      }
      return;
    }

    setProfileValidationToastOpen(false);
    setProfileValidationMessages([]);
    setSaveError("");
    setIsSaving(true);
    try {
      const payload = {
        payment_type: payment || "request",
        payer: buyerToPayer(formData.buyer),
        travelers: touristsToApi(formData.tourists, adults),
      };
      await patchOrder(orderId, payload);

      autoSavePassports(formData, adults, savedPassports);

      saveCheckoutFormToCache();
      nextStep();
      navigate(`${basePath}/${orderId}/payment`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      const msg = e?.message || "Не удалось сохранить заявку";
      setSaveError(msg);
      if (/телефон|номер/i.test(msg)) {
        patchBuyerErrors({ phone: msg });
        setProfileValidationMessages([msg]);
        setProfileValidationToastOpen(true);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styled.personal}>
      <TourFilterToast
        open={profileValidationToastOpen}
        messages={profileValidationMessages}
        title="Проверьте данные в форме"
      />
      <div className={styled.tabs}>
        <div
          className={`${styled.tab} ${styled.tab_hidden} ${payment === "online" ? styled.active : ""}`}
          onClick={() => setPayment("online")}
        >
          Купить онлайн
        </div>

        <div
          className={`${styled.tab} ${payment === "request" ? styled.active : ""}`}
          onClick={() => setPayment("request")}
        >
          Оставить запрос
        </div>
        <div className={styled.tabs__indicator} data-active={payment} />
      </div>

      {/* Форма покупателя */}
      <PersonalDataForm
        formTitle="Покупатель"
        buyer={true}
        errors={errors.buyer}
      />

      {/* Туристы */}
      <div className={styled.tourists}>
        <h2 className={styled.tourists__title}>Данные туристов</h2>
        <div className={styled.tourists__wrapper}>
          {formData.tourists.map((tourist, index) => {
            const isAdult = index < adults;
            const label = isAdult
              ? `Взрослый турист ${index + 1}`
              : `Ребёнок ${index - adults + 1}`;
            return (
              <PersonalDataForm
                key={index}
                controlsTitle={label}
                toggle={false}
                buyer={false}
                touristIndex={index}
                errors={errors.tourists[index] || {}}
                savedPassports={savedPassports}
                foreignPassportRequired={foreignPassportRequired}
              />
            );
          })}
        </div>

      </div>

      {saveError && (
        <p className={styled.saveError} role="alert">
          {saveError}
        </p>
      )}
      <Button onClick={handleNext} disabled={isSaving} style={{ marginTop: ' 20px' }}>
        {isSaving ? "Сохранение…" : "Сохранить и продолжить"}
      </Button>
      <Agreement />
    </div>
  );
};

export default PersonalData;