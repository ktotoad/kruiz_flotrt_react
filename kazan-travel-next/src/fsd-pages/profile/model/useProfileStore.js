// src/pages/profile/model/useProfileStore.js
import { create } from "zustand";

/** Ключ localStorage для кэша формы checkout (покупатель + туристы + способ оплаты). */
export const CHECKOUT_FORM_CACHE_KEY = "kuda_checkout_form";

/** Есть ли активные ошибки полей (true или текст с бэкенда) — для скрытия тоста после исправления. */
export function hasProfileBlockingErrors(errors) {
  if (!errors) return false;
  const buyer = errors.buyer || {};
  for (const v of Object.values(buyer)) {
    if (v === true) return true;
    if (typeof v === "string" && v.trim()) return true;
  }
  for (const t of errors.tourists || []) {
    for (const v of Object.values(t || {})) {
      if (v === true) return true;
      if (typeof v === "string" && v.trim()) return true;
    }
  }
  return false;
}

export const useProfileStore = create((set, get) => ({
  // Этапы
  currentStep: 1,
  maxStep: 1,
  setCurrentStep: (step) => set({ currentStep: step }),
  /**
   * Сброс прогресса шагов при входе в оформление другой заявки (тот же orderId + URL).
   * maxStep/currentStep выставляются по суффиксу пути, чтобы совпадать с глубокой ссылкой.
   */
  bootstrapCheckoutStepsFromPath: (pathname) => {
    let step = 1;
    if (pathname.endsWith("/payment")) step = 2;
    else if (pathname.endsWith("/final")) step = 3;
    set({ currentStep: step, maxStep: step });
  },
  nextStep: () =>
    set((state) => {
      const newStep = state.currentStep + 1;
      return {
        currentStep: newStep,
        maxStep: Math.max(state.maxStep, newStep),
      };
    }),

  // Оплата
  payment: "request",
  setPayment: (payment) => set({ payment }),

  /** Выбранные доп. услуги на шаге Services (массив id/code). */
  selectedServices: [],
  toggleCheckoutService: (id) =>
    set((state) => {
      const ids = state.selectedServices || [];
      const next = ids.includes(id)
        ? ids.filter((s) => s !== id)
        : [...ids, id];
      return { selectedServices: next };
    }),
  setSelectedServices: (ids) =>
    set({ selectedServices: Array.isArray(ids) ? ids : [] }),

  /** Количество взрослых и детей в заявке (из тура). Используется на checkout для списка туристов. */
  tourGuests: { adults: 0, children: 0 },
  setTourGuests: (adults, children) =>
    set({
      tourGuests: {
        adults: adults ?? 0,
        children: children ?? 0,
      },
    }),

  // Данные форм
  formData: {
    buyer: {
      lastName: "",
      firstNameLatin: "",
      birthDate: "",
      citizenship: "",
      phone: "",
      email: "",
      address: "",
      passportSerial: "",
      passportIssueDate: "",
      passportExpiryDate: "",
      passportAuthority: "",
      sex: "male",
      useBuyerData: false,
    },
    tourists: [], // [{ ... }, { ... }]
  },

  // Ошибки (структура зеркальная formData)
  errors: {
    buyer: {},
    tourists: [], // массив объектов ошибок
  },

  /**
   * Заполнить форму покупателя из профиля с API (user.profile).
   * Даты приходят в формате YYYY-MM-DD, в форме хранятся dd.mm.yyyy.
   */
  setBuyerFromProfile: (profile) => {
    if (!profile) return;
    const toFormDate = (iso) => {
      if (!iso) return "";
      const [y, m, d] = iso.split("-");
      return d && m && y ? `${d}.${m}.${y}` : "";
    };
    set((state) => ({
      formData: {
        ...state.formData,
        buyer: {
          ...state.formData.buyer,
          lastName: profile.last_name || "",
          firstNameLatin: profile.first_name || "",
          birthDate: toFormDate(profile.birth_date),
          sex: profile.gender === "female" ? "female" : "male",
          citizenship: (profile.citizenship || "RU").toLowerCase(),
          phone: profile.phone || "",
          email: profile.email || "",
          address: profile.address || "",
          passportSerial: profile.passport_series_number || "",
          passportIssueDate: toFormDate(profile.passport_issue_date),
          passportExpiryDate: toFormDate(profile.passport_valid_until),
          passportAuthority: profile.passport_issued_by || "",
        },
      },
    }));
  },

  // Обновление полей (как раньше)
  updateBuyerField: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        buyer: { ...state.formData.buyer, [field]: value },
      },
      errors: {
        ...state.errors,
        buyer: { ...state.errors.buyer, [field]: false },
      },
    })),

  updateTouristField: (index, field, value) =>
    set((state) => {
      const tourists = [...state.formData.tourists];
      tourists[index] = { ...tourists[index], [field]: value };

      const touristErrors = [...state.errors.tourists];
      touristErrors[index] = { ...touristErrors[index], [field]: false };

      return {
        formData: { ...state.formData, tourists },
        errors: { ...state.errors, tourists: touristErrors },
      };
    }),

  addTourist: () =>
    set((state) => ({
      formData: {
        ...state.formData,
        tourists: [
          ...state.formData.tourists,
          {
            lastName: "",
            firstNameLatin: "",
            birthDate: "",
            citizenship: "",
            passportSerial: "",
            passportIssueDate: "",
            passportExpiryDate: "",
            passportAuthority: "",
            sex: "male",
            useBuyerData: false,
          },
        ],
      },
      errors: {
        ...state.errors,
        tourists: [...state.errors.tourists, {}],
      },
    })),

  /**
   * Заполнить форму туристов из заявки (order.travelers с API).
   * Даты приходят в формате YYYY-MM-DD, в форме — dd.mm.yyyy.
   */
  setTouristsFromOrder: (travelers) => {
    if (!Array.isArray(travelers) || travelers.length === 0) return;
    const toFormDate = (iso) => {
      if (!iso) return "";
      const s = String(iso).split("T")[0];
      const [y, m, d] = s.split("-");
      return d && m && y ? `${d}.${m}.${y}` : "";
    };
    let adults = 0;
    let children = 0;
    const tourists = travelers.map((t) => {
      if (t.traveler_type === "child") children++;
      else adults++;
      return {
        lastName: t.last_name || "",
        firstNameLatin: t.first_name || "",
        birthDate: toFormDate(t.birth_date),
        citizenship: (t.citizenship || "RU").toLowerCase(),
        phone: t.phone || "",
        email: t.email || "",
        address: t.address || "",
        passportSerial: t.passport_series_number || "",
        passportIssueDate: toFormDate(t.passport_issue_date),
        passportExpiryDate: toFormDate(t.passport_valid_until),
        passportAuthority: t.passport_issued_by || "",
        sex: t.gender === "female" ? "female" : "male",
        useBuyerData: false,
      };
    });
    set((state) => ({
      tourGuests: { adults, children },
      formData: { ...state.formData, tourists },
      errors: {
        ...state.errors,
        tourists: tourists.map(() => ({})),
      },
    }));
  },

  /** Синхронизирует количество туристов с tourGuests (adults + children). Вызывается на checkout. */
  setTouristsFromGuests: () => {
    const state = get();
    const adults = state.tourGuests?.adults ?? 0;
    const children = state.tourGuests?.children ?? 0;
    const total = adults + children;
    if (total <= 0) return;
    const emptyTourist = {
      lastName: "",
      firstNameLatin: "",
      birthDate: "",
      citizenship: "",
      passportSerial: "",
      passportIssueDate: "",
      passportExpiryDate: "",
      passportAuthority: "",
      sex: "male",
      useBuyerData: false,
    };
    const current = state.formData.tourists || [];
    const tourists = Array.from({ length: total }, (_, i) =>
      current[i] ? { ...emptyTourist, ...current[i] } : { ...emptyTourist },
    );
    const touristErrors = state.errors.tourists || [];
    const errorsTourists = Array.from(
      { length: total },
      (_, i) => touristErrors[i] || {},
    );
    set({
      formData: { ...state.formData, tourists },
      errors: { ...state.errors, tourists: errorsTourists },
    });
  },

  /**
   * @param {{ foreignPassportRequired?: boolean }} [options]
   *        Если true — для туристов проверка загранпаспорта: 9 цифр в серии/номере, ФИО и «кем выдан» латиницей.
   */
  validateAllForms: (options = {}) => {
    const state = get();
    const foreignPassportRequired = Boolean(options.foreignPassportRequired);
    const errors = {
      buyer: {},
      tourists: state.formData.tourists.map(() => ({})),
    };
    const messages = [];
    let isValid = true;
    let firstErrorField = null; // ← будем хранить путь к первому полю с ошибкой

    const latinNameOk = (v) => /^[a-zA-Z\s\-']+$/.test(v);
    const latinAuthorityOk = (v) => /^[a-zA-Z0-9\s\-'.,()/]+$/.test(v);

    const buyerLabels = {
      lastName: "укажите фамилию",
      firstNameLatin: "укажите имя латиницей",
      birthDate: "укажите дату рождения",
      citizenship: "укажите гражданство",
      phone: "укажите телефон",
      email: "укажите email",
      passportSerial: "серия и номер паспорта (10 цифр)",
    };
    const touristLabels = {
      lastName: "укажите фамилию",
      firstNameLatin: "укажите имя латиницей",
      birthDate: "укажите дату рождения",
      citizenship: "укажите гражданство",
      passportSerial: foreignPassportRequired
        ? "серия и номер загранпаспорта (9 цифр)"
        : "серия и номер паспорта (10 цифр)",
      passportIssueDate: "укажите дату выдачи паспорта",
      passportExpiryDate: "укажите срок действия паспорта",
      passportAuthority: "укажите кем выдан паспорт",
      email: "укажите корректный email",
    };

    const cleanDigits = (str) => (str || "").replace(/\D/g, "");
    const parseFormDate = (str) => {
      if (!str || typeof str !== "string") return null;
      const parts = str.trim().split(".");
      if (parts.length !== 3) return null;
      const [d, m, y] = parts.map(Number);
      if (!d || !m || !y) return null;
      const date = new Date(y, m - 1, d);
      if (
        date.getFullYear() !== y ||
        date.getMonth() !== m - 1 ||
        date.getDate() !== d
      ) {
        return null;
      }
      date.setHours(0, 0, 0, 0);
      return date;
    };
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // Валидация покупателя
    const requiredBuyerFields = [
      "lastName",
      "firstNameLatin",
      // "birthDate",
      "citizenship",
      "phone",
      "email",
    ];

    for (const field of requiredBuyerFields) {
      const value = state.formData.buyer[field]?.toString().trim() || "";

      let hasError = false;

      if (!value) {
        hasError = true;
      } else if (field === "passportSerial") {
        const digits = cleanDigits(value);
        if (digits.length !== 10) hasError = true;
      } else if (field === "phone") {
        const digits = cleanDigits(value);
        if (digits.length !== 11) hasError = true;
      } else if (field === "email") {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) hasError = true;
      }

      if (hasError) {
        errors.buyer[field] = true;
        isValid = false;
        if (!value) {
          messages.push(`Покупатель: ${buyerLabels[field] || "заполните поле"}`);
        } else if (field === "passportSerial") {
          messages.push("Покупатель: в серии и номере паспорта должно быть 10 цифр");
        } else if (field === "phone") {
          messages.push("Покупатель: телефон должен содержать 11 цифр");
        } else if (field === "email") {
          messages.push("Покупатель: укажите корректный email");
        } else {
          messages.push(`Покупатель: ${buyerLabels[field] || "проверьте поле"}`);
        }
        // Запоминаем первое поле с ошибкой
        if (!firstErrorField) {
          firstErrorField = `buyer-${field}`;
        }
      }
    }

    // Валидация туристов
    state.formData.tourists.forEach((tourist, index) => {
      const touristErrors = {};
      const requiredTouristFields = [
        "lastName",
        "firstNameLatin",
        "birthDate",
        "citizenship",
        "passportSerial",
        "passportIssueDate",
        // "passportExpiryDate",
        "passportAuthority",
      ];

      for (const field of requiredTouristFields) {
        const value = tourist[field]?.toString().trim() || "";

        let hasError = false;

        if (!value) {
          hasError = true;
        } else if (foreignPassportRequired) {
          if (field === "lastName" || field === "firstNameLatin") {
            if (!latinNameOk(value)) hasError = true;
          } else if (field === "passportAuthority") {
            if (!latinAuthorityOk(value)) hasError = true;
          } else if (field === "passportSerial") {
            const digits = cleanDigits(value);
            if (digits.length !== 9) hasError = true;
          } else if (field === "passportIssueDate") {
            const issueDate = parseFormDate(value);
            if (!issueDate || issueDate >= todayStart) hasError = true;
          } else if (field === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) hasError = true;
          }
        } else if (field === "passportSerial") {
          const digits = cleanDigits(value);
          if (digits.length !== 10) hasError = true;
        } else if (field === "passportIssueDate") {
          const issueDate = parseFormDate(value);
          if (!issueDate || issueDate >= todayStart) hasError = true;
        } else if (field === "email") {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) hasError = true;
        }

        if (hasError) {
          touristErrors[field] = true;
          isValid = false;
          const who = `Турист ${index + 1}`;
          if (!value) {
            messages.push(`${who}: ${touristLabels[field] || "заполните поле"}`);
          } else if (foreignPassportRequired && (field === "lastName" || field === "firstNameLatin")) {
            messages.push(`${who}: фамилия и имя — только латинскими буквами, как в загранпаспорте`);
          } else if (foreignPassportRequired && field === "passportAuthority") {
            messages.push(`${who}: поле «кем выдан» — латиница и цифры, как в документе`);
          } else if (field === "passportSerial") {
            messages.push(
              foreignPassportRequired
                ? `${who}: в серии и номере загранпаспорта должно быть 9 цифр`
                : `${who}: в серии и номере паспорта должно быть 10 цифр`,
            );
          } else if (field === "passportIssueDate") {
            messages.push(`${who}: дата выдачи паспорта должна быть в прошлом`);
          } else if (field === "email") {
            messages.push(`${who}: укажите корректный email`);
          } else {
            messages.push(`${who}: ${touristLabels[field] || "проверьте поле"}`);
          }
          // Первое поле туриста с ошибкой
          if (!firstErrorField) {
            firstErrorField = `tourist-${index}-${field}`;
          }
        }
      }
      errors.tourists[index] = touristErrors;
    });

    set({ errors });

    return { isValid, firstErrorField, messages };
  },

  // Сброс ошибок (если нужно)
  clearErrors: () => set({ errors: { buyer: {}, tourists: [] } }),

  /** Ошибки с бэкенда по полям покупателя (например { phone: 'текст' }). */
  patchBuyerErrors: (patch) =>
    set((state) => ({
      errors: {
        ...state.errors,
        buyer: { ...state.errors.buyer, ...patch },
      },
    })),

  /** Сохранить данные формы checkout в localStorage (при клике «Сохранить и продолжить»). */
  saveCheckoutFormToCache: () => {
    try {
      const state = get();
      const payload = {
        formData: state.formData,
        payment: state.payment,
        selectedServices: state.selectedServices || [],
      };
      localStorage.setItem(CHECKOUT_FORM_CACHE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn("Не удалось сохранить форму checkout в кэш:", e);
    }
  },
}));
