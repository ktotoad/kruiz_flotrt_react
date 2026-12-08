"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from '@/shared/lib/router';
import { TourCard } from "@/entities/profile-selected-card/tour-card/ui/TourCard";
import { getTourOrderList } from "@/shared/api/orderApi";
import { isTripsPageStatus, normalizeOrderProfileStatus } from "@/shared/lib/orderProfileStatus";

import styled from "./SelectedEntities.module.css";

const SelectedEntities = (props) => {
  const { data: orders = [] } = useQuery({
    queryKey: ["tourOrders"],
    queryFn: getTourOrderList,
  });

  const visibleOrders = orders.filter((order) => isTripsPageStatus(order?.status));

  const processByStatus = (status) => {
    const s = normalizeOrderProfileStatus(status);
    return s === "draft" || s === "request";
  };

  if (visibleOrders.length === 0) return <section className={styled.entities}>
      <h1 className={styled.entities__text}>У вас нет предстоящих путешествий</h1>
      <p className={styled.entities__text}>Воспользуйтесь каталогом и найдите новое путешествие!</p>

      <Link to="/tours" className={styled.entities__back_to_search}>Вернуться к поиску</Link>
    </section>

  return (
    <section className={styled.entities}>
      <h1 className={styled.entities__title}>{props.title}</h1>
      {visibleOrders.map((order) => (
        <TourCard
          key={order.id}
          order={order}
          process={processByStatus(order.status)}
        />
      ))}
    </section>
  );
};

export default SelectedEntities;
