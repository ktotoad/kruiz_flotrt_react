"use client";

import React, { useEffect } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useFavoritesStore } from '@/shared/store/useFavoritesStore';
import { fetchCruise } from '@/shared/api/infoflotApi';
import TourCard from '@/entities/tour-card';
import CruiseCard from '@/entities/cruise-card';
import './Favorites.css';
import Loader from '@/widgets/loader';

const Favorites = () => {
  const { favorites, cruisesId, cleanExpired } = useFavoritesStore();

  // Очищаем просроченные сущности
  useEffect(() => {
    cleanExpired();
  }, [cleanExpired]);

  const cruisesQueries = useQueries({
    queries: (cruisesId || []).map((id) => ({
      queryKey: ['cruise', id],
      queryFn: () => fetchCruise(id),
      staleTime: 30 * 60 * 1000,
      enabled: !!id,
    })),
  });

  const hasTours = favorites.length > 0;
  const hasCruises = (cruisesId || []).length > 0;

  const isCruisesLoading = cruisesQueries.some((q) => q.isPending);

  return (
    <div className="favorites container">
      <h1 className="favorites__title">
        <span className="favorites__subtitle">Доступно в течение 2 часов</span>
      </h1>

      {!hasTours && !hasCruises ? (
        <p className="favorites__empty">Вы ещё ничего не добавили в избранное</p>
      ) : (
        <>
          {hasTours && (
            <ul className="favorites__list">
              {favorites.map((item) => (
                <TourCard key={item.id} tour={item.tour} />
              ))}
            </ul>
          )}

          {hasCruises && (
            <section className="favorites__section">
              <h2 className="favorites__section-title">Круизы</h2>

              {isCruisesLoading && (
                <div className="favorites__loading">
                  <Loader variant="inline" />
                </div>
              )}

              <ul className="favorites__list favorites__list--cruises">
                {(cruisesId || []).map((id, idx) => {
                  const cruise = cruisesQueries[idx]?.data;
                  if (!cruise) return null;
                  return <CruiseCard key={id} cruise={cruise} />;
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default Favorites;