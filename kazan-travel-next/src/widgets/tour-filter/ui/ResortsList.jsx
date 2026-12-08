"use client";

import React from "react";

const ResortsList = ({
  regionsData,
  isLoadingRegions,
  countryId,
  selectedRegionIds,
  setFilter,
}) => (
  <div className="filter__item filter__item--checkboxes">
    <div
      className="filter__checkbox-group"
      style={{ overflowY: regionsData ? "auto" : "hidden" }}
    >
      {countryId ? (
        ""
      ) : (
        <span
          className="loader"
          style={{ width: `24px`, height: "24px" }}
        ></span>
      )}
      {isLoadingRegions ? (
        <p style={{ padding: "10px", color: "#adb7c0" }}>
          Загрузка курортов...
        </p>
      ) : countryId ? (
        <>
          <label className="filter__checkbox" htmlFor="resort-any">
            <input
              className="filter__checkbox-input"
              type="checkbox"
              name="resort-any"
              id="resort-any"
              checked={selectedRegionIds.length === 0}
              onChange={() => setFilter("regionIds", [])}
            />
            <span className="filter__checkbox-text filter__checkbox-default">
              Любой курорт
            </span>
          </label>
          {Array.isArray(regionsData)
            ? regionsData.map((region) => {
                const regionId = region.id || region.regionId || region.value;
                return (
                  <label key={regionId} className="filter__checkbox">
                    <input
                      className="filter__checkbox-input"
                      type="checkbox"
                      value={regionId}
                      checked={selectedRegionIds.includes(Number(regionId))}
                      onChange={(e) => {
                        const id = Number(regionId);
                        if (!Number.isFinite(id)) return;
                        const next = e.target.checked
                          ? Array.from(new Set([...selectedRegionIds, id]))
                          : selectedRegionIds.filter((x) => x !== id);
                        setFilter("regionIds", next);
                      }}
                    />
                    <span className="filter__checkbox-text">
                      {region.name ||
                        region.label ||
                        region.title ||
                        String(region.id)}
                    </span>
                  </label>
                );
              })
            : ""}
        </>
      ) : null}
    </div>
  </div>
);

export default ResortsList;
