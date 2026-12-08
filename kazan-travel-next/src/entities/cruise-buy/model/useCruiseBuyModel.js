"use client";

import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "@/shared/lib/router";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import { createCruiseOrder, setCheckoutAccessToken } from "@/shared/api/orderApi";
import { fetchCruiseCabinsSearch } from "@/shared/api/infoflotApi";

/** Номер/метка каюты из ответа GET /cabins — совпадает с `cabin_name` в ответе /cabins/search. */
function resolveCabinNameForSearch(selectedCabin) {
  if (!selectedCabin || typeof selectedCabin !== "object") return null;
  const v =
    selectedCabin.name ??
    selectedCabin.number ??
    selectedCabin.cabin_number;
  if (v == null || String(v).trim() === "") return null;
  return String(v).trim();
}

/**
 * Ответ GET …/cabins/search: часто `[{ "15268": { total, cabin_name, ... }, ... }]` — ищем блок с нужным cabin_name.
 */
function findRiverCabinSearchRow(apiResponse, cabinName) {
  const needle = String(cabinName ?? "").trim();
  if (!needle) return null;

  const rows = [];

  const visit = (node) => {
    if (node == null || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (node.cabin_name != null && node.total != null) {
      rows.push(node);
      return;
    }
    for (const v of Object.values(node)) {
      if (v && typeof v === "object") visit(v);
    }
  };

  visit(apiResponse);
  return (
    rows.find((r) => String(r.cabin_name).trim() === needle) ?? null
  );
}

export function useCruiseBuyModel({ cruiseBuyData, ship, onSelectCabin }) {
  const navigate = useNavigate();
  const {
    selectedCabin,
    selectedCabinPrice,
    adultCount,
    cabinsData,
    applyRiverCabinSearchPricing,
    revertRiverSearchPricingToStatic,
  } = useCabinsStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [riverPricingLoading, setRiverPricingLoading] = useState(false);
  const [riverPricingError, setRiverPricingError] = useState("");

  const selectedCabinLabel = useMemo(
    () => resolveCabinNameForSearch(selectedCabin),
    [selectedCabin],
  );

  const isSeaCruise = !!cruiseBuyData?.isSeaFormattedCabins;

  /** Речной круиз: итог по Infoflot GET /cruises/:id/cabins/search (не умножаем цену из /cabins на число взрослых). */
  useEffect(() => {
    if (isSeaCruise || !cruiseBuyData?.id || !selectedCabin) {
      setRiverPricingError("");
      setRiverPricingLoading(false);
      return;
    }

    if (!selectedCabinLabel) {
      setRiverPricingLoading(false);
      setRiverPricingError(
        "Не удалось определить номер каюты для расчёта. Выберите каюту из списка ещё раз.",
      );
      revertRiverSearchPricingToStatic();
      return;
    }

    const ac = new AbortController();
    setRiverPricingLoading(true);
    setRiverPricingError("");

    fetchCruiseCabinsSearch(cruiseBuyData.id, {
      adult_count: adultCount,
      retiree_count: 0,
      child_place_count: 0,
      child_without_place_count: 0,
    })
      .then((data) => {
        if (ac.signal.aborted) return;
        const row = findRiverCabinSearchRow(data, selectedCabinLabel);
        if (!row) {
          revertRiverSearchPricingToStatic();
          setRiverPricingError(
            "Не найден расчёт для выбранной каюты. Попробуйте изменить состав туристов.",
          );
          return;
        }
        const total = row.total;
        if (total == null || !Number.isFinite(Number(total))) {
          throw new Error("Ответ API без итоговой стоимости для каюты");
        }
        applyRiverCabinSearchPricing(Number(total), row);
      })
      .catch((e) => {
        if (ac.signal.aborted) return;
        revertRiverSearchPricingToStatic();
        setRiverPricingError(e?.message || "Не удалось рассчитать стоимость");
      })
      .finally(() => {
        if (!ac.signal.aborted) setRiverPricingLoading(false);
      });

    return () => ac.abort();
  }, [
    isSeaCruise,
    cruiseBuyData?.id,
    selectedCabinLabel,
    adultCount,
    selectedCabin,
    applyRiverCabinSearchPricing,
    revertRiverSearchPricingToStatic,
  ]);

  const handleSelectCabin = () => {
    if (typeof onSelectCabin === "function") {
      onSelectCabin();
      return;
    }
    const section = document.getElementById("cabin-selection");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleShowOnScheme = () => {
    if (typeof onSelectCabin === "function") {
      onSelectCabin(selectedCabinLabel, { preferScheme: true });
      return;
    }
    const section = document.getElementById("cabin-scheme-selection");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleBook = async () => {
    if (!cruiseBuyData || !selectedCabin || !selectedCabinPrice) return;

    const cruisePhotos = (cruiseBuyData.photos || [])
      .map((p) => (typeof p === "string" ? p : p.filename))
      .filter(Boolean);
    const shipPhotos = (ship?.photos || [])
      .map((p) => (typeof p === "string" ? p : p.filename))
      .filter(Boolean);
    const images = [
      ...cruisePhotos,
      ...shipPhotos.filter((url) => !cruisePhotos.includes(url)),
    ];

    const payload = {
      cruise: cruiseBuyData,
      cabin: selectedCabin,
      cabinPrice: selectedCabinPrice,
      ship,
      adultCount,
      images,
      timetable: cruiseBuyData.timetable || [],
      include: cruiseBuyData.include || "",
      shipDescription: ship?.descriptionBig || "",
      shipCabinTypes: ship?.cabinTypes || [],
      cabinsData,
    };

    setLoading(true);
    setError("");
    try {
      const order = await createCruiseOrder(payload);
      if (order?.checkout_access_token) {
        setCheckoutAccessToken(order.id, order.checkout_access_token);
      }
      navigate(`/profile/cruise-checkout/${order.id}`);
    } catch (e) {
      setError(e?.message || "Не удалось создать заявку");
    } finally {
      setLoading(false);
    }
  };

  const isReadyToBook =
    !!selectedCabin &&
    !!selectedCabinPrice &&
    (isSeaCruise ||
      (!!selectedCabinPrice.isRiverSearchTotal &&
        !riverPricingLoading &&
        !riverPricingError));

  return {
    selectedCabin,
    selectedCabinPrice,
    adultCount,
    loading,
    error,
    riverPricingLoading,
    riverPricingError,
    isReadyToBook,
    handleSelectCabin,
    handleShowOnScheme,
    handleBook,
  };
}
