import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import { createCruiseOrder, setCheckoutAccessToken } from "@/shared/api/orderApi";

function resolveSelectedCabinId(selectedCabin, cabinsData) {
  const extractCabins = (input) => {
    const result = [];
    const seen = new Set();

    const walk = (node) => {
      if (!node) return;
      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }
      if (typeof node !== "object") return;
      if (seen.has(node)) return;
      seen.add(node);

      const looksLikeCabin =
        node.type_id != null &&
        (node.id != null ||
          node.cabin_id != null ||
          node.name != null ||
          node.number != null);

      if (looksLikeCabin) {
        result.push(node);
      }

      Object.values(node).forEach(walk);
    };

    walk(input);
    return result;
  };

  if (!selectedCabin) return null;
  if (selectedCabin.id != null) return String(selectedCabin.id);
  if (selectedCabin.cabin_id != null) return String(selectedCabin.cabin_id);

  const cabinsList = extractCabins(cabinsData?.cabins);

  const selectedName = selectedCabin.name != null ? String(selectedCabin.name) : null;
  const selectedNumber =
    selectedCabin.number != null
      ? String(selectedCabin.number)
      : selectedCabin.cabin_number != null
        ? String(selectedCabin.cabin_number)
        : null;
  const selectedDeckId =
    selectedCabin.deck_id != null ? String(selectedCabin.deck_id) : null;

  const matchedCabin = cabinsList.find((cabin) => {
    if (!cabin) return false;
    const sameType = cabin.type_id == selectedCabin.type_id;
    if (!sameType) return false;

    const cabinName = cabin.name != null ? String(cabin.name) : null;
    const cabinNumber = cabin.number != null ? String(cabin.number) : null;
    const cabinDeckId = cabin.deck_id != null ? String(cabin.deck_id) : null;

    const sameName = selectedName && cabinName === selectedName;
    const sameNameAsNumber = selectedName && cabinNumber === selectedName;
    const sameNumber = selectedNumber && cabinNumber === selectedNumber;
    const sameNumberAsName = selectedNumber && cabinName === selectedNumber;
    const sameDeck = selectedDeckId && cabinDeckId === selectedDeckId;

    return (
      sameName ||
      sameNameAsNumber ||
      sameNumber ||
      sameNumberAsName ||
      (sameDeck && (sameName || sameNameAsNumber || sameNumber || sameNumberAsName))
    );
  });

  if (matchedCabin?.id != null) return String(matchedCabin.id);
  if (matchedCabin?.cabin_id != null) return String(matchedCabin.cabin_id);

  const deckFallbackCandidates = cabinsList.filter((cabin) => {
    if (!cabin) return false;
    const sameType = cabin.type_id == selectedCabin.type_id;
    const sameDeck =
      selectedDeckId && cabin.deck_id != null
        ? String(cabin.deck_id) === selectedDeckId
        : false;
    return sameType && sameDeck;
  });

  if (deckFallbackCandidates.length === 1) {
    const candidate = deckFallbackCandidates[0];
    if (candidate?.id != null) return String(candidate.id);
    if (candidate?.cabin_id != null) return String(candidate.cabin_id);
  }

  console.log("[useCruiseBuyModel] failed to resolve cabin id", {
    selectedCabin,
    cabinsCount: cabinsList.length,
    deckFallbackCandidates: deckFallbackCandidates.length,
    cabinsSample: cabinsList.slice(0, 5),
  });
  return null;
}

export function useCruiseBuyModel({ cruiseBuyData, ship, onSelectCabin }) {
  const navigate = useNavigate();
  const { selectedCabin, selectedCabinPrice, adultCount, cabinsData } =
    useCabinsStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedCabinId = useMemo(
    () => resolveSelectedCabinId(selectedCabin, cabinsData),
    [selectedCabin, cabinsData]
  );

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
    console.log("[useCruiseBuyModel] show on scheme clicked", {
      selectedCabinId,
      selectedCabin,
    });
    if (typeof onSelectCabin === "function") {
      onSelectCabin(selectedCabinId, { preferScheme: true });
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

  const isReadyToBook = !!selectedCabin && !!selectedCabinPrice;

  return {
    selectedCabin,
    selectedCabinPrice,
    adultCount,
    loading,
    error,
    isReadyToBook,
    handleSelectCabin,
    handleShowOnScheme,
    handleBook,
  };
}
