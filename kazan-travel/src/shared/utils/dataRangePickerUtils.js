const MONTHS_SHORT = [
  'янв', 'фев', 'мар', 'апр', 'май', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'
];

export const formatRangeLabel = (fromStr, toStr) => {
  if (!fromStr) return "";

  const from = parseDateStr(fromStr);
  const to = parseDateStr(toStr);

  if (!from) return "";

  const fromDay = from.getDate();
  const fromMonth = MONTHS_SHORT[from.getMonth()];

  if (!to) {
    return `${fromDay} ${fromMonth} – ...`;
  }

  const toDay = to.getDate();
  const toMonth = MONTHS_SHORT[to.getMonth()];

  return `${fromDay} ${fromMonth} – ${toDay} ${toMonth}`;
};

export const parseDateStr = (str) => {
  if (!str) return null;
  const [d, m, y] = str.split(".").map(Number);
  const date = new Date(y, m - 1, d);
  return isNaN(date.getTime()) ? null : date;
};

export const formatDate = (date) => {
  if (!date) return "";
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
};
