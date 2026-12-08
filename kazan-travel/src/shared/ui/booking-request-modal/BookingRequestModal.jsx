import { useMemo, useState } from "react";
import { IMaskInput } from "react-imask";
import styled from "./BookingRequestModal.module.css";

const PHONE_MASK = "+{7} 000 000-00-00";

const sanitizeInput = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const INITIAL_VALUES = {
  name: "",
  phone: "",
  message: "",
};

const BookingRequestModal = ({ isOpen, actionTitle = "", onClose }) => {
  const [formValues, setFormValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});

  const formTitle = useMemo(
    () =>
      actionTitle
        ? `${actionTitle} — заявка`
        : "Запрос на изменение бронирования",
    [actionTitle]
  );

  const validate = (values) => {
    const nextErrors = {};
    const name = values.name.trim();
    const phoneDigits = values.phone.replace(/\D/g, "");
    const message = values.message.trim();

    if (name.length < 2) nextErrors.name = "Введите имя (минимум 2 символа)";
    if (phoneDigits.length < 11) nextErrors.phone = "Введите корректный телефон";
    if (message.length < 10) {
      nextErrors.message = "Введите сообщение (минимум 10 символов)";
    }

    return nextErrors;
  };

  const handleTextChange = (field) => (e) => {
    const value = e.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handlePhoneChange = (value) => {
    setFormValues((prev) => ({ ...prev, phone: value }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: "" }));
    }
  };

  const closeAndReset = () => {
    setErrors({});
    setFormValues(INITIAL_VALUES);
    onClose?.();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate(formValues);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    // Санитизация перед будущей интеграцией с API.
    const payload = {
      action: sanitizeInput(actionTitle),
      name: sanitizeInput(formValues.name.trim()),
      phone: sanitizeInput(formValues.phone.trim()),
      message: sanitizeInput(formValues.message.trim()),
    };
    void payload;

    closeAndReset();
  };

  if (!isOpen) return null;

  return (
    <div className={styled.modalOverlay} onClick={closeAndReset}>
      <div
        className={styled.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={formTitle}
      >
        <button
          type="button"
          className={styled.modalClose}
          onClick={closeAndReset}
          aria-label="Закрыть"
        >
          ×
        </button>

        <h3 className={styled.modalTitle}>{formTitle}</h3>

        <form className={styled.form} onSubmit={handleSubmit} noValidate>
          <label className={styled.field}>
            <span className={styled.label}>Имя</span>
            <input
              type="text"
              className={styled.input}
              value={formValues.name}
              onChange={handleTextChange("name")}
              placeholder="Введите имя"
            />
            {errors.name && <span className={styled.error}>{errors.name}</span>}
          </label>

          <label className={styled.field}>
            <span className={styled.label}>Телефон</span>
            <IMaskInput
              mask={PHONE_MASK}
              className={styled.input}
              value={formValues.phone}
              onAccept={handlePhoneChange}
              placeholder="+7 999 999-99-99"
            />
            {errors.phone && <span className={styled.error}>{errors.phone}</span>}
          </label>

          <label className={styled.field}>
            <span className={styled.label}>Текст сообщения</span>
            <textarea
              className={styled.textarea}
              value={formValues.message}
              onChange={handleTextChange("message")}
              placeholder="Опишите ваш запрос"
              rows={4}
            />
            {errors.message && <span className={styled.error}>{errors.message}</span>}
          </label>

          <button type="submit" className={styled.submit}>
            Отправить
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingRequestModal;
