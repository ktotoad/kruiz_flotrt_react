import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCruiseOrderList } from "@/shared/api/orderApi";
import { SelectedCruiseCard } from "@/entities/profile-selected-card/cruise-card";

import entitiesStyled from "../SelectedEntities/SelectedEntities.module.css";
import styled from "./SelectedCruises.module.css";

function normalizeStatus(raw) {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return s || null;
}

function toDisplayStatus(apiStatus) {
  const s = normalizeStatus(apiStatus);
  if (["active", "confirmed", "draft", "request", "unpayed"].includes(s)) return "active";
  if (s === "finished") return "done";
  if (s === "cancelled") return "cancelled";
  return "active";
}

const SelectedCruises = () => {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["cruiseOrders"],
    queryFn: getCruiseOrderList,
  });

  // Показываем только круизы в статусах "Черновик" и "Заявка"
  const activeOrders = orders.filter((o) =>
    ["draft", "request"].includes(normalizeStatus(o?.status))
  );

  if (isLoading) {
    return (
      <section className={entitiesStyled.entities}>
        <p className={entitiesStyled.entities__text}>Загрузка…</p>
      </section>
    );
  }

  if (activeOrders.length === 0) {
    return (
      <section className={entitiesStyled.entities}>
        <h1 className={entitiesStyled.entities__text}>
          Пока здесь нет путешествий
        </h1>
        <p className={entitiesStyled.entities__text}>
          Но всегда можно их найти на нашем сайте.
        </p>
        <Link to="/cruises" className={entitiesStyled.entities__back_to_search}>
          Перейти к поиску
        </Link>
      </section>
    );
  }

  return (
    <section className={styled.section}>
      <h1 className={entitiesStyled.entities__title}>Мои круизы</h1>
      <ul className={styled.list}>
        {activeOrders.map((order) => (
          <li key={order.id} className={styled.listItem}>
            <SelectedCruiseCard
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
