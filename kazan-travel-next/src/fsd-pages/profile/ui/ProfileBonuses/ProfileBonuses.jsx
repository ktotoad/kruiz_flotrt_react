"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import styled from "./ProfileBonuses.module.css";
import { getUserBonuses } from "@/shared/api/authApi";

export default function ProfileBonuses() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["userBonuses"],
    queryFn: getUserBonuses,
  });

  useEffect(() => {
    if (data !== undefined) {
      console.log("[ProfileBonuses] ответ API:", data);
    }
  }, [data]);

  const balance =
    data && typeof data.balance === "number" && !Number.isNaN(data.balance)
      ? data.balance
      : 0;

  let label = String(balance);
  if (isLoading) {
    label = "…";
  } else if (isError) {
    label = "0";
  }

  const title =
    data?.detail ||
    (data?.raw != null ? JSON.stringify(data.raw) : undefined);

  return (
    <div className={styled.root} title={title || undefined}>
      Количество бонусов — {label}
    </div>
  );
}
