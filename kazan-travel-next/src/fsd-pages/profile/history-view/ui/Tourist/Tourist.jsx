"use client";

import styled from "./Tourist.module.css";

function genderLabel(gender) {
  if (gender === "female") return "Женщина";
  return "Мужчина";
}

function travelerTypeLabel(traveler_type, index) {
  const num = index + 1;
  if (traveler_type === "child") return `Ребёнок ${num}`;
  return `Взрослый турист ${num}`;
}

const Tourist = ({ travelers = [] }) => {
  if (!travelers.length) {
    return (
      <div className={styled.buyer}>
        <h4 className={styled.buyer__title}>
          Взрослый турист 1 · <span style={{ fontWeight: '500' }}>Мужчина</span>
        </h4>
        <ul className={styled.buyer__info}>
          <li className={styled.buyer__infoRow}>
            <ul className={styled.buyer__dataList}>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Фамилия и Имя</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Дата рождения</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Гражданство</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
            </ul>
          </li>
          <li className={styled.buyer__infoRow}>
            <ul className={styled.buyer__dataList}>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Серия и номер паспорта</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Дата выдачи паспорта</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Паспорт действует до</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
            </ul>
          </li>
          <li className={styled.buyer__infoRow}>
            <ul className={styled.buyer__dataList}>
              <li className={styled.buyer__data}>
                <span className={styled.buyer__dataLabel}>Кем выдан</span>
                <span className={styled.buyer__dataValue}>—</span>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <>
      {travelers.map((t, index) => (
        <div key={t.id ?? index} className={styled.buyer}>
          <h4 className={styled.buyer__title}>
            {travelerTypeLabel(t.traveler_type, index)} ·{" "}
            <span style={{ fontWeight: 700 }}>{genderLabel(t.gender)}</span>
          </h4>
          <ul className={styled.buyer__info}>
            <li className={styled.buyer__infoRow}>
              <ul className={styled.buyer__dataList}>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Фамилия и Имя</span>
                  <span className={styled.buyer__dataValue}>
                    {[t.last_name, t.first_name].filter(Boolean).join(" ") || "—"}
                  </span>
                </li>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Дата рождения</span>
                  <span className={styled.buyer__dataValue}>{t.birth_date ?? "—"}</span>
                </li>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Гражданство</span>
                  <span className={styled.buyer__dataValue}>{t.citizenship ?? "—"}</span>
                </li>
              </ul>
            </li>
            <li className={styled.buyer__infoRow}>
              <ul className={styled.buyer__dataList}>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Серия и номер паспорта</span>
                  <span className={styled.buyer__dataValue}>
                    {t.passport_series_number ?? "—"}
                  </span>
                </li>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Дата выдачи паспорта</span>
                  <span className={styled.buyer__dataValue}>
                    {t.passport_issue_date ?? "—"}
                  </span>
                </li>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Паспорт действует до</span>
                  <span className={styled.buyer__dataValue}>
                    {t.passport_valid_until ?? "—"}
                  </span>
                </li>
              </ul>
            </li>
            <li className={styled.buyer__infoRow}>
              <ul className={styled.buyer__dataList}>
                <li className={styled.buyer__data}>
                  <span className={styled.buyer__dataLabel}>Кем выдан</span>
                  <span className={styled.buyer__dataValue}>
                    {t.passport_issued_by ?? "—"}
                  </span>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      ))}
    </>
  );
};

export default Tourist;