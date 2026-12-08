"use client";

import React from "react";

const getOperatorId = (op) => op.id || op.operatorId || op.value;
const getOperatorName = (op) =>
  op.name || op.label || op.title || String(op.id);

const normalizeOperators = (data) => {
  if (Array.isArray(data)) return data;
  return data?.data || data?.operators || [];
};

const OperatorsList = ({
  operatorsData,
  isLoadingOperators,
  departureId,
  countryId,
  selectedOperatorIds,
  setFilter,
}) => (
  <div className="filter__item filter__item--checkboxes span-2">
    <div
      className="filter__checkbox-group"
      style={{ overflowY: countryId ? "auto" : "hidden" }}
    >
      {countryId ? (
        ""
      ) : (
        <span
          className="loader"
          style={{ width: `24px`, height: "24px" }}
        ></span>
      )}
      {isLoadingOperators ? (
        <p style={{ padding: "10px", color: "#adb7c0" }}>
          Загрузка туроператоров...
        </p>
      ) : departureId && countryId ? (
        <>
          <label className="filter__checkbox">
            <input
              className="filter__checkbox-input"
              type="checkbox"
              checked={selectedOperatorIds.length === 0}
              onChange={() => setFilter("operatorIds", [])}
            />
            <span className="filter__checkbox-text filter__checkbox-default">
              Все туроператоры
            </span>
          </label>
          {normalizeOperators(operatorsData).map((operator) => {
            const opId = getOperatorId(operator);
            return (
              <label key={opId} className="filter__checkbox">
                <input
                  className="filter__checkbox-input"
                  type="checkbox"
                  value={opId}
                  checked={selectedOperatorIds.includes(Number(opId))}
                  onChange={(e) => {
                    const id = Number(opId);
                    if (!Number.isFinite(id)) return;
                    const next = e.target.checked
                      ? Array.from(new Set([...selectedOperatorIds, id]))
                      : selectedOperatorIds.filter((x) => x !== id);
                    setFilter("operatorIds", next);
                  }}
                />
                <span className="filter__checkbox-text">
                  {getOperatorName(operator)}
                </span>
              </label>
            );
          })}
        </>
      ) : null}
    </div>
  </div>
);

export default OperatorsList;
