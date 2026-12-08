/**
 * Ограничения Tourvisor / бизнес-правила для тур-фильтра.
 * Используются на странице туров и в фильтре на главной.
 */

export const TOUR_FILTER_CONSTRAINTS = {
  /** Максимум календарных дней в диапазоне дат вылета (включительно) */
  MAX_DATE_RANGE_DAYS: 21,
  NIGHTS_MIN: 1,
  NIGHTS_MAX: 28,
  /** Разница «ночей до» − «ночей от» не больше этого значения */
  MAX_NIGHTS_SPAN: 10,
};

const MS_PER_DAY = 86400000;

export function parseDdMmYyyy(str) {
  if (!str) return null;
  const [dd, mm, yyyy] = String(str).split(".");
  if (!dd || !mm || !yyyy) return null;
  const d = Number(dd);
  const m = Number(mm);
  const y = Number(yyyy);
  if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(y))
    return null;
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

function inclusiveDaySpan(fromStr, toStr) {
  const from = parseDdMmYyyy(fromStr);
  const to = parseDdMmYyyy(toStr);
  if (!from || !to) return null;
  const u1 = Date.UTC(
    from.getFullYear(),
    from.getMonth(),
    from.getDate(),
  );
  const u2 = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.floor((u2 - u1) / MS_PER_DAY) + 1;
}

/**
 * @param {{
 *   departureId: unknown,
 *   countryId: unknown,
 *   dateFrom: string,
 *   dateTo: string,
 *   nightsFrom: unknown,
 *   nightsTo: unknown,
 *   adults: unknown,
 * }} input
 */
export function buildTourFilterValidation(input) {
  const {
    departureId,
    countryId,
    dateFrom,
    dateTo,
    nightsFrom,
    nightsTo,
    adults,
  } = input;

  const { MAX_DATE_RANGE_DAYS, NIGHTS_MIN, NIGHTS_MAX, MAX_NIGHTS_SPAN } =
    TOUR_FILTER_CONSTRAINTS;

  const messages = [];
  const invalidFields = {
    departureCity: !departureId,
    destinationCountry: !countryId,
    dateRange: false,
    nights: false,
    adults: !(Number(adults) >= 1),
  };

  if (!dateFrom || !dateTo) {
    invalidFields.dateRange = true;
    messages.push("Укажите даты вылета");
  } else {
    const fromD = parseDdMmYyyy(dateFrom);
    const toD = parseDdMmYyyy(dateTo);
    if (!fromD || !toD) {
      invalidFields.dateRange = true;
      messages.push("Проверьте формат дат (дд.мм.гггг)");
    } else {
      const u1 = Date.UTC(
        fromD.getFullYear(),
        fromD.getMonth(),
        fromD.getDate(),
      );
      const u2 = Date.UTC(toD.getFullYear(), toD.getMonth(), toD.getDate());
      if (u2 < u1) {
        invalidFields.dateRange = true;
        messages.push("Дата окончания не может быть раньше даты начала");
      } else {
        const span = inclusiveDaySpan(dateFrom, dateTo);
        if (span != null && span > MAX_DATE_RANGE_DAYS) {
          invalidFields.dateRange = true;
          messages.push(
            `Диапазон дат не может превышать ${MAX_DATE_RANGE_DAYS} дней`,
          );
        }
      }
    }
  }

  const nf = Number(nightsFrom);
  const nt = Number(nightsTo);
  const nightsMissing =
    nightsFrom === "" ||
    nightsFrom === null ||
    nightsFrom === undefined ||
    nightsTo === "" ||
    nightsTo === null ||
    nightsTo === undefined ||
    !Number.isFinite(nf) ||
    !Number.isFinite(nt);

  if (nightsMissing) {
    invalidFields.nights = true;
    messages.push("Укажите количество ночей");
  } else {
    const nfInt = Math.round(nf);
    const ntInt = Math.round(nt);
    const integers =
      Number.isInteger(nf) &&
      Number.isInteger(nt) &&
      nf === nfInt &&
      nt === ntInt;

    if (
      !integers ||
      nfInt < NIGHTS_MIN ||
      nfInt > NIGHTS_MAX ||
      ntInt < NIGHTS_MIN ||
      ntInt > NIGHTS_MAX
    ) {
      invalidFields.nights = true;
      messages.push(
        `Количество ночей: целые числа от ${NIGHTS_MIN} до ${NIGHTS_MAX}`,
      );
    } else if (ntInt < nfInt) {
      invalidFields.nights = true;
      messages.push(
        "«Ночей до» не может быть меньше, чем «ночей от»",
      );
    } else if (ntInt - nfInt > MAX_NIGHTS_SPAN) {
      invalidFields.nights = true;
      messages.push(
        `Разброс ночей не может превышать ${MAX_NIGHTS_SPAN} ночей`,
      );
    }
  }

  if (invalidFields.departureCity) {
    messages.push("Выберите город вылета");
  }
  if (invalidFields.destinationCountry) {
    messages.push("Выберите страну");
  }
  if (invalidFields.adults) {
    messages.push("Укажите не менее одного взрослого");
  }

  const hasAnyError = Object.values(invalidFields).some(Boolean);

  return {
    invalidFields,
    messages,
    hasAnyError,
  };
}
