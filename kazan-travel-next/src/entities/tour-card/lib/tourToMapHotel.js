/**
 * Карточка тура -> точка для EntitiesMap.
 * Без координат карта не открывается: вызывающий код прячет «Показать на карте».
 */
export function tourToMapHotel(tour) {
  if (!tour || typeof tour !== "object") return null;

  const lat = Number(
    tour.latitude ?? tour.hotel?.common?.latitude ?? tour.hotel?.latitude ?? tour.coordinates?.[0],
  );
  const lon = Number(
    tour.longitude ?? tour.hotel?.common?.longitude ?? tour.hotel?.longitude ?? tour.coordinates?.[1],
  );
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const images = Array.isArray(tour.images)
    ? tour.images
        .map((item) => (typeof item === "string" ? item : item?.filename || item?.url))
        .filter(Boolean)
    : [];

  return {
    id: tour.id ?? tour.hotel?.id ?? tour.tickets?.[0]?.tourId,
    name: tour.hotelName || tour.title || tour.hotel?.name || "Отель",
    coordinates: [lat, lon],
    price: tour.price,
    images,
    address: tour.location || tour.hotel?.name || "",
    badgeRating: tour.rating ?? tour.hotel?.category ?? "",
    rating: tour.likeRating ?? tour.hotel?.rating ?? "",
    reviews: tour.reviewsCount ?? 0,
    nights: tour.nights ?? tour.tickets?.[0]?.nights ?? "",
  };
}
