export const formatShipImages = (images) => {
  let s = 3;
  let groopie = images?.reduce(
    (a, t, i) => (i % s ? a[a.length - 1].push(t) : a.push([t]), a),
    [],
  );

  const shipImages = groopie?.map((image) => {
    return {
      main: image[0]?.filename,
      thumb1: image[1]?.filename,
      thumb2: image[2]?.filename,
    };
  });

  return shipImages;
};

export const formatRouteShort = (route) => {
  if (!route) return "";

  const points = route
    .split("–")
    .map(p =>
      p
        .replace(/\(.*?\)/g, "") // удаляем все скобки с содержимым
        .replace(/\s+/g, " ") // лишние пробелы
        .replace(/:/g, "")
        .trim()
    )
    .filter(Boolean); // убираем пустые элементы

  if (points.length <= 3) {
    return points.join(" – ");
  }

  const first = points[0];
  const middle = points[Math.floor(points.length / 2)];
  const last = points[points.length - 1];

  return `${first} – ${middle} – ${last}`;
};
