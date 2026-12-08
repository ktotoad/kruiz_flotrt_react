import { useMemo } from "react";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import { formatPrice } from "@/entities/cabin-card/model/utils";
import SeaCabinCategoryCard from "./SeaCabinCategoryCard";

import styled from "./SeaCabinSelection.module.css";

/**
 * Секция выбора кают для морских круизов.
 * Отображает группы кают (Внутренняя, С окном, С балконом…)
 * и категории внутри каждой группы из SeaCategoriesV2.
 */
const SeaCabinSelection = ({ ship }) => {
  const { cabinsData } = useCabinsStore();
  const groups = cabinsData?.cabinGroups || [];

  const shipCabins = useMemo(() => ship?.cabins || [], [ship]);
  const deckSchemeUrl = ship?.files?.scheme?.path || null;

  if (groups.length === 0) {
    return (
      <article id="cabin-selection" className={styled.cabins}>
        <div className={styled.cabins__header}>
          <h2 className={styled.cabins__title}>
            Каюты морского круиза загружаются…
          </h2>
        </div>
      </article>
    );
  }

  return (
    <article id="cabin-selection" className={styled.cabins}>
      <div className={styled.cabins__header}>
        <h2 className={styled.cabins__title}>Выбор каюты</h2>
      </div>

      {groups.map((group) => (
        <div key={group.id} className={styled.group}>
          <div className={styled.group__header}>
            <h3 className={styled.group__title}>{group.title}</h3>
            {group.groupMinPrice?.rub && (
              <span className={styled.group__price}>
                от {formatPrice(group.groupMinPrice.rub)}
              </span>
            )}
          </div>

          <ul className={styled.group__list}>
            {(group.cabinCategories || []).map((category) => (
              <SeaCabinCategoryCard
                key={category.id}
                category={category}
                shipCabins={shipCabins}
                deckSchemeUrl={deckSchemeUrl}
              />
            ))}
          </ul>
        </div>
      ))}
    </article>
  );
};

export default SeaCabinSelection;
