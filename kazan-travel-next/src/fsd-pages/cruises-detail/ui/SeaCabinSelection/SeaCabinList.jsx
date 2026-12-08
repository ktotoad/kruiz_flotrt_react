"use client";

import { useState, useMemo } from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import ModalGallery from "@/shared/ui/ModalGallery";

import styled from "./SeaCabinList.module.css";

/**
 * Список конкретных кают для выбранной категории морского круиза.
 * Каюты берутся из ship.cabins, группируются по палубам.
 */
const SeaCabinList = ({ category, tariffKey, shipCabins, deckSchemeUrl }) => {
  const { selectSeaCategory, selectedCabin } = useCabinsStore();
  const [schemeOpen, setSchemeOpen] = useState(false);

  const cabinsByDeck = useMemo(() => {
    const filtered = (shipCabins || []).filter(
      (c) => c.typeId === category.id,
    );
    const grouped = {};
    for (const cabin of filtered) {
      const deckName = cabin.deck?.name || "Без палубы";
      if (!grouped[deckName]) grouped[deckName] = [];
      grouped[deckName].push(cabin);
    }
    for (const deck of Object.keys(grouped)) {
      grouped[deck].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    }
    return grouped;
  }, [shipCabins, category.id]);

  const deckNames = Object.keys(cabinsByDeck).sort();
  const totalCabins = Object.values(cabinsByDeck).reduce((sum, arr) => sum + arr.length, 0);

  const handleSelectCabin = (cabin) => {
    selectSeaCategory(category, tariffKey, cabin);
    document.getElementById("cruise-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (totalCabins === 0) {
    return (
      <div className={styled.list}>
        <p className={styled.empty}>Каюта будет назначена автоматически</p>
      </div>
    );
  }

  return (
    <div className={styled.list}>
      <div className={styled.header}>
        <p className={styled.header__title}>
          Выберите каюту · {totalCabins} шт.
        </p>
        {deckSchemeUrl && (
          <button
            type="button"
            className={styled.scheme_link}
            onClick={() => setSchemeOpen(true)}
          >
            Схема палуб
          </button>
        )}
      </div>

      {deckNames.map((deckName) => (
        <div key={deckName} className={styled.deck}>
          <p className={styled.deck__title}>{deckName}</p>
          <div className={styled.deck__cabins}>
            {cabinsByDeck[deckName].map((cabin) => {
              const isActive =
                selectedCabin?.isSea &&
                selectedCabin?.shipCabinId === cabin.id;
              return (
                <button
                  key={cabin.id}
                  type="button"
                  className={`${styled.cabin_btn} ${isActive ? styled.cabin_btn_active : ""}`}
                  onClick={() => handleSelectCabin(cabin)}
                  title={`${cabin.typeFriendlyName} · ${deckName} · ${cabin.places?.main || 0} осн. мест`}
                >
                  {cabin.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {deckSchemeUrl && (
        <ModalGallery
          isOpen={schemeOpen}
          onClose={() => setSchemeOpen(false)}
          title="Схема палуб"
          description={`${category.friendlyName} (${category.title})`}
          images={[{ main: deckSchemeUrl }]}
        />
      )}
    </div>
  );
};

export default SeaCabinList;
