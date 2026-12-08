"use client";

import { Link } from '@/shared/lib/router';
import { useQuery } from "@tanstack/react-query";
import { getCruiseOrderList } from "@/shared/api/orderApi";
import CruiseHistoryCard from "@/entities/history-card/ui/CruiseHistoryCard";

import styled from "../SelectedEntities/SelectedEntities.module.css";
import Loader from "@/widgets/loader";
import { isTripsPageStatus, normalizeOrderProfileStatus } from "@/shared/lib/orderProfileStatus";

function toDisplayStatus(apiStatus) {
  const s = normalizeOrderProfileStatus(apiStatus);
  if (["draft", "request", "unpayed"].includes(s)) return "active";
  if (s === "finished") return "done";
  if (s === "cancelled") return "cancelled";
  return "active";
}

const SelectedCruises = () => {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["cruiseOrders"],
    queryFn: getCruiseOrderList,
  });

  const activeOrders = orders.filter((o) => isTripsPageStatus(o?.status));

  if (isLoading) {
    return (
      <section className={styled.entities}>
        <Loader variant="inline" />
      </section>
    );
  }

  if (activeOrders.length === 0) {
    return (
      <section className={styled.entities}>
        <h1 className={styled.entities__text}>
          Пока здесь нет путешествий
        </h1>
        <p className={styled.entities__text}>
          Но всегда можно их найти на нашем сайте.
        </p>
        <Link to="/cruises" className={styled.entities__back_to_search}>
          Перейти к поиску
        </Link>
      </section>
    );
  }

  return (
    <section className={styled.entities}>
      <h1 className={styled.entities__title}>Мои круизы</h1>
      <ul className={styled.entities__list}>
        {activeOrders.map((order) => (
          <li key={order.id}>
            <CruiseHistoryCard
              status={toDisplayStatus(order.status)}
              order={order}
              linkTo={`/profile/cruise-checkout/${order.id}`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SelectedCruises;
