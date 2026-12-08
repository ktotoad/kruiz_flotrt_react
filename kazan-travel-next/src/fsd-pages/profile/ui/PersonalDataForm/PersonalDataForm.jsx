"use client";

import React, { useState, useEffect, useMemo } from "react";
import { IMaskInput } from "react-imask";

import CustomSelect from "@/shared/ui/Select/CustomSelect";
import CustomDatePicker from "@/shared/ui/DatePicker/CustomDatePicker";

import { useProfileStore } from "@/pages/profile/model/useProfileStore";

import styled from "./PersonalDataForm.module.css";

const ALLOWED_EMAIL_TLDS = new Set([
  'ru', 'rf', 'su',
  'by', 'kz', 'ua', 'md', 'am', 'az', 'ge', 'kg', 'tj', 'tm', 'uz',
  'com', 'org', 'net', 'info', 'biz', 'io', 'co', 'me',
]);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/** YYYY-MM-DD → dd.mm.yyyy */
const isoToForm = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}.${m}.${y}` : '';
};

/** Для ФИО в загранпаспорте: только латиница, пробел, дефис, апостроф. */
const sanitizeLatinName = (s) => String(s).replace(/[^a-zA-Z\s\-']/g, '');

/** Поле «кем выдан» заграна: латиница, цифры, пробел и типичные знаки. */
const sanitizeLatinAuthority = (s) =>
  String(s).replace(/[^a-zA-Z0-9\s\-'.,()/]/g, '');

const PersonalDataForm = ({
  formTitle = false,
  controlsTitle = false,
  toggle = false,
  buyer = true,
  touristIndex = null,
  errors = {},
  onFieldChange,
  savedPassports = [],
  /** true → заголовок секции «Загран Паспорт» (ответ API passport-requirements). */
  foreignPassportRequired = false,
}) => {
  const { formData, updateBuyerField, updateTouristField } = useProfileStore();

  const isBuyer = buyer && touristIndex === null;
  const data = isBuyer ? formData.buyer : formData.tourists[touristIndex] || {};
  const updateField = isBuyer
    ? updateBuyerField
    : (field, value) => updateTouristField(touristIndex, field, value);

  const prefix = isBuyer ? 'buyer' : `tourist-${touristIndex}`;

  const [localEmailError, setLocalEmailError] = useState('');

  const passportsForSelect = useMemo(() => {
    if (foreignPassportRequired) {
      return savedPassports.filter((p) => p?.foreign_passport);
    }
    return savedPassports;
  }, [savedPassports, foreignPassportRequired]);

  const passportOptions = passportsForSelect.map((p) => {
    const fp = p.foreign_passport;
    const serial = foreignPassportRequired
      ? fp?.passport_series_number
      : p.passport_series_number;
    const ln = foreignPassportRequired ? (fp?.last_name_latin || p.last_name) : p.last_name;
    const fn = foreignPassportRequired ? (fp?.first_name_latin || p.first_name) : p.first_name;
    return {
      value: String(p.id),
      label: `${ln || ''} ${fn || ''}${serial ? ` — ${serial}` : ''}`.trim(),
    };
  });

  const fillFromPassport = (passportId) => {
    const passport = passportsForSelect.find((p) => String(p.id) === String(passportId));
    if (!passport) return;

    if (foreignPassportRequired && passport.foreign_passport) {
      const fp = passport.foreign_passport;
      updateField('lastName', fp.last_name_latin || '');
      updateField('firstNameLatin', fp.first_name_latin || '');
      updateField('birthDate', isoToForm(passport.birth_date));
      updateField('sex', passport.gender === 'female' ? 'female' : 'male');
      updateField('citizenship', (fp.citizenship || passport.citizenship || 'RU').toLowerCase());
      updateField('phone', passport.phone || '');
      updateField('email', passport.email || '');
      updateField('address', passport.address || '');
      updateField('passportSerial', fp.passport_series_number || '');
      updateField('passportIssueDate', isoToForm(fp.passport_issue_date));
      updateField('passportExpiryDate', isoToForm(fp.passport_valid_until));
      updateField('passportAuthority', fp.passport_issued_by || '');
      return;
    }

    updateField('lastName', passport.last_name || '');
    updateField('firstNameLatin', passport.first_name || '');
    updateField('birthDate', isoToForm(passport.birth_date));
    updateField('sex', passport.gender === 'female' ? 'female' : 'male');
    updateField('citizenship', (passport.citizenship || 'RU').toLowerCase());
    updateField('phone', passport.phone || '');
    updateField('email', passport.email || '');
    updateField('address', passport.address || '');
    updateField('passportSerial', passport.passport_series_number || '');
    updateField('passportIssueDate', isoToForm(passport.passport_issue_date));
    updateField('passportExpiryDate', isoToForm(passport.passport_valid_until));
    updateField('passportAuthority', passport.passport_issued_by || '');
  };

  const isValidTld = (tld) => {
    if (!tld) return false;
    return ALLOWED_EMAIL_TLDS.has(tld.toLowerCase());
  };

  const validateEmail = (value) => {
    const email = value?.trim() || '';

    if (!email) return '';
    if (!email.includes('@')) return 'Email должен содержать @';
    if (!EMAIL_REGEX.test(email)) return 'Некорректный формат e-mail';

    const parts = email.split('.');
    const tld = parts[parts.length - 1]?.toLowerCase();
    if (tld && !isValidTld(tld)) {
      return 'Недопустимая доменная зона';
    }

    return '';
  };

  const handleEmailChange = (e) => {
    let value = e.target.value;

    value = value.replace(/\s+/g, '');
    value = value.replace(/[^a-zA-Z0-9._%+-@]/g, '');

    const atParts = value.split('@');
    if (atParts.length > 2) {
      value = atParts[0] + '@' + atParts.slice(1).join('');
    }

    updateField("email", value);

    if (value && EMAIL_REGEX.test(value)) {
      const tld = value.split('.').pop()?.toLowerCase();
      if (tld && isValidTld(tld)) {
        setLocalEmailError('');
        if (onFieldChange) onFieldChange('email');
      } else if (tld) {
        setLocalEmailError('Недопустимая доменная зона');
      }
    } else if (value) {
      setLocalEmailError(validateEmail(value));
    } else {
      setLocalEmailError('');
    }
  };

  useEffect(() => {
    if (errors.email) {
      setLocalEmailError(errors.email);
    }
  }, [errors.email]);

  return (
    <div className={`${styled.form} ${buyer ? '' : styled.form__tourist}`}>
      <div className={styled.form__header}>
        {formTitle && <h2 className={styled.form__title}>{formTitle}</h2>}
        {!buyer &&
          <div className={styled.form__controls}>
            {controlsTitle && (
              <h3 className={styled.form__controlsTitle}>{controlsTitle}</h3>
            )}
            <div className={styled.form__controlsBody}>
              <ul className={styled.radioButtons}>
                <li className={styled.radioButton}>
                  <label className={styled.option}>
                    <input
                      className={styled.option__radio}
                      type="radio"
                      value="male"
                      name={isBuyer ? 'sex_buyer' : `sex_tourist_${touristIndex}`}
                      checked={(data.sex || 'male') === 'male'}
                      onChange={() => updateField('sex', 'male')}
                    />
                    <span className={styled.option__text}>Мужчина</span>
                  </label>
                </li>
                <li className={styled.radioButton}>
                  <label className={styled.option}>
                    <input
                      className={styled.option__radio}
                      type="radio"
                      value="female"
                      name={isBuyer ? 'sex_buyer' : `sex_tourist_${touristIndex}`}
                      checked={(data.sex || 'male') === 'female'}
                      onChange={() => updateField('sex', 'female')}
                    />
                    <span className={styled.option__text}>Женщина</span>
                  </label>
                </li>
              </ul>
              {toggle && (
                <div className={styled.toggle__container}>
                  <div className={styled.toggle}>
                    <div className={styled.toggle__bullet}></div>
                  </div>
                  <p className={styled.toggle__desc}>
                    Использовать данные покупателя
                  </p>
                </div>
              )}

              {passportOptions.length > 0 && (
                <div className={styled.passportSelect}>
                  <CustomSelect
                    placeholder="Выбрать из сохранённых паспортов"
                    value=""
                    onChange={(val) => fillFromPassport(val)}
                    options={passportOptions}
                    className={`${styled.passportSelectInput} form-select`}
                  />
                </div>
              )}
            </div>
          </div>}

      </div>

      <div className={styled.personalDataForm}>
        {!buyer && foreignPassportRequired && (
          <p className={styled.passportSectionHint}>
            Укажите данные как в загранпаспорте: фамилия, имя и все поля документа — только
            латиницей (как в машиночитаемой зоне).
          </p>
        )}
        <div className={styled.formWrapper}>
          {/* Фамилия */}
          <div className={styled.formControl}>
            <label className={styled.formLabel}>Фамилия</label>
            <input
              type="text"
              data-field={`${prefix}-lastName`}
              className={`${styled.formInput} ${errors.lastName ? styled.inputError : ""}`}
              placeholder={foreignPassportRequired && !buyer ? "IVANOV" : "Введите вашу фамилию"}
              autoCapitalize={foreignPassportRequired && !buyer ? "characters" : undefined}
              value={data.lastName || ""}
              onChange={(e) => {
                const v =
                  foreignPassportRequired && !buyer
                    ? sanitizeLatinName(e.target.value)
                    : e.target.value;
                updateField("lastName", v);
                if (onFieldChange && errors.lastName) onFieldChange('lastName');
              }}
            />
          </div>

          {/* Имя */}
          <div className={styled.formControl}>
            <label className={styled.formLabel}>Имя</label>
            <input
              type="text"
              data-field={`${prefix}-firstNameLatin`}
              className={`${styled.formInput} ${errors.firstNameLatin ? styled.inputError : ""}`}
              placeholder={foreignPassportRequired && !buyer ? "IVAN" : "Введите ваше имя"}
              autoCapitalize={foreignPassportRequired && !buyer ? "characters" : undefined}
              value={data.firstNameLatin || ""}
              onChange={(e) => {
                const v =
                  foreignPassportRequired && !buyer
                    ? sanitizeLatinName(e.target.value)
                    : e.target.value;
                updateField("firstNameLatin", v);
                if (onFieldChange && errors.firstNameLatin) onFieldChange('firstNameLatin');
              }}
            />
          </div>

          {/* Дата рождения */}
          {!buyer && <div className={styled.formControl}>
            <label className={styled.formLabel}>Дата рождения</label>
            <CustomDatePicker
              value={data.birthDate || ""}
              onChange={(date) => {
                updateField("birthDate", date);
                if (onFieldChange && errors.birthDate) onFieldChange('birthDate');
              }}
              placeholder="дд.мм.гггг"
              className={`${styled.formInput} ${errors.birthDate ? styled.inputError : ""}`}
            />
          </div>}

          {/* Гражданство */}
          <div className={styled.formControl}>
            <CustomSelect
              placeholder="Гражданство"
              value={data.citizenship || ""}
              onChange={(val) => {
                updateField("citizenship", val);
                if (onFieldChange && errors.citizenship) onFieldChange('citizenship');
              }}
              options={[
                { value: "ru", label: "Россия" },
                { value: "by", label: "Беларусь" },
                { value: "kz", label: "Казахстан" },
                { value: "other", label: "Другое" },
              ]}
              className={`${errors.citizenship ? styled.selectError : ''} form-select`}
            />
          </div>

          {buyer && (
            <>
              {/* Номер телефона */}
              <div className={styled.formControl}>
                <label className={styled.formLabel}>Номер телефона</label>
                <IMaskInput
                  mask="+{7} 000 000-00-00"
                  className={`${styled.formInput} ${errors.phone ? styled.inputError : ""}`}
                  data-field={`${prefix}-phone`}
                  placeholder="+7 999 999-99-99"
                  value={data.phone || ""}
                  onAccept={(value) => {
                    updateField("phone", value);
                    if (onFieldChange && errors.phone) onFieldChange('phone');
                  }}
                />
                {typeof errors.phone === "string" && errors.phone && (
                  <span className={styled.formError} role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              {/* Электронная почта */}
              <div className={styled.formControl}>
                <label className={styled.formLabel}>Электронная почта</label>
                <input
                  type="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  className={`${styled.formInput} ${(errors.email || localEmailError) ? styled.inputError : ""}`}
                  data-field={`${prefix}-email`}
                  placeholder="name@example.ru"
                  value={data.email || ""}
                  onChange={handleEmailChange}
                  required
                />

                {(localEmailError || errors.email) && (
                  <span className={styled.formError}>
                    {localEmailError || errors.email}
                  </span>
                )}
              </div>

              {/* Адрес проживания */}
              {!buyer && <div className={`${styled.formControl} ${styled.formControlAddress}`}>
                <label className={styled.formLabel}>Адрес проживания</label>
                <input
                  type="text"
                  className={`${styled.formInput} ${errors.address ? styled.inputError : ""}`}
                  data-field={`${prefix}-address`}
                  placeholder="Введите адрес"
                  value={data.address || ""}
                  onChange={(e) => {
                    updateField("address", e.target.value);
                    if (onFieldChange && errors.address) onFieldChange('address');
                  }}
                />
              </div>}
            </>
          )}
        </div>

        {/* Паспорт */}
        {!buyer && <div className={styled.formPassport}>
          <h2 className={styled.passportSectionTitle}>
            {foreignPassportRequired ? "Загран Паспорт" : "Паспорт"}
          </h2>

          <div className={styled.formWrapper}>
            {/* Серия и номер */}
            <div className={`${styled.formControl} ${styled.formControlSerialNumber}`}>
              <label className={styled.formLabel}>Серия и номер</label>
              <IMaskInput
                key={foreignPassportRequired ? "passport-foreign" : "passport-internal"}
                mask={foreignPassportRequired ? "00 0000000" : "0000 000000"}
                className={`${styled.formInput} ${errors.passportSerial ? styled.inputError : ""}`}
                data-field={`${prefix}-passportSerial`}
                placeholder={foreignPassportRequired ? "12 3456789" : "1234 567890"}
                value={data.passportSerial || ""}
                onAccept={(value) => {
                  updateField("passportSerial", value);
                  if (onFieldChange && errors.passportSerial) onFieldChange('passportSerial');
                }}
              />
            </div>

            {/* Дата выдачи */}
            <div className={styled.formControl}>
              <label className={styled.formLabel}>Дата выдачи</label>
              <CustomDatePicker
                value={data.passportIssueDate || ""}
                onChange={(date) => {
                  updateField("passportIssueDate", date);
                  if (onFieldChange && errors.passportIssueDate) onFieldChange('passportIssueDate');
                }}
                placeholder="дд.мм.гггг"
                className={`${styled.formInput} ${errors.passportIssueDate ? styled.inputError : ""}`}
              />
            </div>

            {/* Действует до */}
            {/* <div className={styled.formControl}>
              <label className={styled.formLabel}>Действует до</label>
              <CustomDatePicker
                value={data.passportExpiryDate || ""}
                onChange={(date) => {
                  updateField("passportExpiryDate", date);
                  if (onFieldChange && errors.passportExpiryDate) onFieldChange('passportExpiryDate');
                }}
                placeholder="дд.мм.гггг"
                className={`${styled.formInput} ${errors.passportExpiryDate ? styled.inputError : ""}`}
              />
            </div> */}

            {/* Кем выдан */}
            <div className={`${styled.formControl} ${styled.formControlAuthority}`}>
              <label className={styled.formLabel}>Кем выдан</label>
              <input
                type="text"
                className={`${styled.formInput} ${errors.passportAuthority ? styled.inputError : ""}`}
                data-field={`${prefix}-passportAuthority`}
                placeholder={
                  foreignPassportRequired
                    ? "MINISTRY OF INTERNAL AFFAIRS ..."
                    : "УФМС России по г. Москве..."
                }
                value={data.passportAuthority || ""}
                onChange={(e) => {
                  const v = foreignPassportRequired
                    ? sanitizeLatinAuthority(e.target.value)
                    : e.target.value;
                  updateField("passportAuthority", v);
                  if (onFieldChange && errors.passportAuthority) onFieldChange('passportAuthority');
                }}
              />
            </div>
          </div>
        </div>}
      </div>
    </div>
  );
};

export default PersonalDataForm;