"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useHistoryFilterStore } from "@/pages/profile/model/historyFilterStore";
import Layout from "../../ui/Layout/Layout";
import Content from "../../ui/Content/Content";
import Aside from "../../ui/Aside/Aside";
import Contacts from "@/pages/profile/ui/Contacts/Contacts";
import HistoryCard from "@/entities/history-card/ui/HistoryCard";
import CruiseHistoryCard from "@/entities/history-card/ui/CruiseHistoryCard";
import { getTourOrderList, getCruiseOrderList } from "@/shared/api/orderApi";
import { isHistoryPageStatus, normalizeOrderProfileStatus } from "@/shared/lib/orderProfileStatus";

import styled from "./History.module.css";

function toDisplayStatus(apiStatus) {
  const s = normalizeOrderProfileStatus(apiStatus);
  if (["active", "confirmed"].includes(s)) return "active";
  if (s === "finished") return "done";
  if (s === "cancelled") return "cancelled";
  return "active";
}

function matchStatusTab(apiStatus, statusTab) {
  const s = normalizeOrderProfileStatus(apiStatus);
  if (!s || !isHistoryPageStatus(apiStatus)) return false;
  if (statusTab === "all") return true;
  if (statusTab === "active") return ["active", "confirmed"].includes(s);
  if (statusTab === "cancelled") return s === "cancelled";
  if (statusTab === "done") return s === "finished";
  return false;
}

/** Сортировка: последнее изменение заявки (как в API: updated_at). */
function getOrderLastModifiedMs(order) {
  const raw = order?.updated_at ?? order?.created_at;
  if (raw == null || raw === "") return 0;
  const t = new Date(raw).getTime();
  return Number.isFinite(t) ? t : 0;
}

const History = () => {
  const { typeFilter } = useHistoryFilterStore();
  const [status, setStatus] = useState("all");

  const { data: tourOrders = [] } = useQuery({
    queryKey: ["tourOrders"],
    queryFn: getTourOrderList,
  });

  const { data: cruiseOrders = [] } = useQuery({
    queryKey: ["cruiseOrders"],
    queryFn: getCruiseOrderList,
  });

  const allTourHistory = tourOrders.filter((o) => isHistoryPageStatus(o?.status));
  const allCruiseHistory = cruiseOrders.filter((o) => isHistoryPageStatus(o?.status));

  // На странице истории показываем и туры, и круизы (фильтр по типу в меню отключён)
  const showTours = true;
  const showCruises = true;

  const filteredTours = showTours
    ? allTourHistory.filter((o) => matchStatusTab(o?.status, status))
    : [];

  const filteredCruises = showCruises
    ? allCruiseHistory.filter((o) => matchStatusTab(o?.status, status))
    : [];

  /** Туры и круизы в одной ленте, свежие изменения сверху */
  const historyItems = useMemo(() => {
    const items = [
      ...filteredTours.map((order) => ({ kind: "tour", order })),
      ...filteredCruises.map((order) => ({ kind: "cruise", order })),
    ];
    items.sort(
      (a, b) => getOrderLastModifiedMs(b.order) - getOrderLastModifiedMs(a.order),
    );
    return items;
  }, [filteredTours, filteredCruises]);

  const noResults = historyItems.length === 0;

  return (
    <div className="history container">
      <h1 className="profile__title">История бронирований</h1>
      <Layout>
        <Content>
          <div className={styled.tabs}>
            <ul className={styled.tabs__list}>
              <li
                className={`${styled.tab} ${status === "all" ? styled.active : ""}`}
                onClick={() => setStatus("all")}
              >
                <span className={styled.tab__name}>Все</span>
              </li>
              <li
                className={`${styled.tab} ${status === "active" ? styled.active : ""}`}
                onClick={() => setStatus("active")}
              >
                <span className={styled.tab__name}>Активные</span>
              </li>
              <li
                className={`${styled.tab} ${status === "cancelled" ? styled.active : ""}`}
                onClick={() => setStatus("cancelled")}
              >
                <span className={styled.tab__name}>Отмененные</span>
              </li>
              <li
                className={`${styled.tab} ${status === "done" ? styled.active : ""}`}
                onClick={() => setStatus("done")}
              >
                <span className={styled.tab__name}>Завершенные</span>
              </li>
            </ul>
          </div>
          <div className={styled.cards}>
            {noResults && (
              <span style={{ fontSize: "25px", fontWeight: 600, color: 'gray' }}>
                История отсутствует
              </span>
            )}
            {historyItems.map(({ kind, order }) =>
              kind === "tour" ? (
                <HistoryCard
                  key={`tour-${order.id}`}
                  status={toDisplayStatus(order.status)}
                  type="tour"
                  order={order}
                />
              ) : (
                <CruiseHistoryCard
                  key={`cruise-${order.id}`}
                  status={toDisplayStatus(order.status)}
                  order={order}
                />
              ),
            )}
          </div>
        </Content>
        <Aside>
          <Contacts />
        </Aside>
      </Layout>
    </div>
  );
};

export default History;
