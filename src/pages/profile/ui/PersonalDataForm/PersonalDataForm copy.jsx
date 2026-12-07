import React, { useState } from "react";
import { IMaskInput } from "react-imask";

import CustomSelect from "@/shared/ui/Select/CustomSelect";
import CustomDatePicker from "@/shared/ui/DatePicker/CustomDatePicker"; // ✅
import DateRangePicker from "@/shared/ui/DatePicker/DateRangePicker";

import { SecurityShieldIcon } from "@/shared/ui/icons";

import { useProfileStore } from "@/pages/profile/model/useProfileStore";

import styled from "./PersonalDataForm.module.css";

const PersonalDataForm = (props) => {
  const {
    formTitle = false,
    controlsTitle = false,
    toggle = false,
    buyer = true,
  } = props;
  const [citizenship, setCitizenship] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [passport, setPassport] = useState("");

  const { inc } = useProfileStore();

  return (
    <div className={styled.form}>
      <div className={styled.form__header}>
        {formTitle && <h2 className={styled.form__title}>{formTitle}</h2>}
        <div className={styled.form__controls}>
          {controlsTitle && (
            <h3 className={styled.form__controlsTitle}>{controlsTitle}</h3>
          )}
          <div className={styled.form__controlsBody}>
            <ul className={styled.radioButtons}>
              <li className={styled.radioButton}>
                <label className={styled.option}>
                  <input
                    class={styled.option__radio}
                    type="radio"
                    value="male"
                    name="sex"
                  />
                  <span class={styled.option__text}>Мужчина</span>
                </label>
              </li>
              <li className={styled.radioButton}>
                <label className={styled.option}>
                  <input
                    class={styled.option__radio}
                    type="radio"
                    value="female"
                    name="sex"
                  />
                  <span class={styled.option__text}>Женщина</span>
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
          </div>
        </div>
      </div>
      <div className={styled.personalDataForm}>
        {/* Первый блок полей */}
        <div className={styled.formWrapper}>
          <div className={styled.formControl}>
            <label className={styled.formLabel}>Фамилия</label>
            <input
              type="text"
              className={styled.formInput}
              placeholder="Введите вашу фамилию"
            />
          </div>

          <div className={styled.formControl}>
            <label className={styled.formLabel}>Имя (латиницей)</label>
            <input
              type="text"
              className={styled.formInput}
              placeholder="Введите ваше имя"
            />
          </div>

          <div className={styled.formControl}>
            <label className={styled.formLabel}>Дата рождения</label>
            <CustomDatePicker
              value={selectedDate}
              onChange={setSelectedDate}
              placeholder="дд.мм.гггг"
              className={styled.formInput} // если DatePicker передаёт className
            />
          </div>

          <div className={styled.formControl}>
            <CustomSelect
              placeholder="Гражданство"
              value={citizenship}
              onChange={setCitizenship}
              options={[
                { value: "ru", label: "Россия" },
                { value: "by", label: "Беларусь" },
                { value: "kz", label: "Казахстан" },
                { value: "other", label: "Другое" },
              ]}
            />
          </div>

          {buyer && (
            <>
              <div className={styled.formControl}>
                <label className={styled.formLabel}>Номер телефона</label>
                <IMaskInput
                  mask="+{7} 000 000-00-00"
                  className={styled.formInput}
                  placeholder="+7 999 999-99-99"
                  value={phoneNumber}
                  onAccept={(value) => setPhoneNumber(value)}
                />
              </div>

              <div className={styled.formControl}>
                <label className={styled.formLabel}>Электронная почта</label>
                <input
                  type="email"
                  className={styled.formInput}
                  placeholder="info@email.com"
                />
              </div>

              <div
                className={`${styled.formControl} ${styled.formControlAddress}`}
              >
                <label className={styled.formLabel}>Адрес проживания</label>
                <input
                  type="text"
                  className={styled.formInput}
                  placeholder="Введите адрес"
                />
              </div>
            </>
          )}
        </div>

        {/* Блок паспорта */}
        <div className={styled.formPassport}>
          <h2 className={styled.passportSectionTitle}>Паспорт</h2>

          <div className={styled.formWrapper}>
            <div
              className={`${styled.formControl} ${styled.formControlSerialNumber}`}
            >
              <label className={styled.formLabel}>Серия и номер</label>
              <IMaskInput
                mask="0000 000000"
                className={styled.formInput}
                placeholder="1234 567890"
                value={passport}
                onAccept={(value) => setPassport(value)}
              />
            </div>

            <div className={styled.formControl}>
              <label className={styled.formLabel}>Дата выдачи</label>
              <CustomDatePicker
                value={issueDate}
                onChange={setIssueDate}
                placeholder="дд.мм.гггг"
                className={styled.formInput}
              />
            </div>

            <div className={styled.formControl}>
              <label className={styled.formLabel}>Действует до</label>
              <CustomDatePicker
                value={expiryDate}
                onChange={setExpiryDate}
                placeholder="дд.мм.гггг"
                className={styled.formInput}
              />
            </div>

            <div
              className={`${styled.formControl} ${styled.formControlAuthority}`}
            >
              <label className={styled.formLabel}>Кем выдан</label>
              <input
                type="text"
                className={styled.formInput}
                placeholder="УФМС России по г. Москве, Отделение в районе..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalDataForm;
