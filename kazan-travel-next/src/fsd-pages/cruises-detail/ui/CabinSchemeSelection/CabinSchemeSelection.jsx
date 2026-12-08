"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useMediaQuery } from "react-responsive";

import DeckSvg from "./DeckSvg";
import CabinSchemeModal from "../CabinSchemeModal";

import styled from "./CabinSchemeSelection.module.css";
import { getInfoflotApiBaseUrl } from "@/shared/config/widgetConfig";

const DEFAULT_DECK_IMAGE = "/assets/img/cruises/scheme.svg";

function schemeSource(ship) {
  const direct = ship?.svgScheme?.url;
  if (typeof direct === "string" && direct) return direct;
  if (Array.isArray(ship?.schemes)) {
    const found = ship.schemes.find((item) => item?.url);
    if (found?.url) return found.url;
  }
  return null;
}

function proxiedSchemeUrl(url) {
  if (!url) return null;
  const base = String(getInfoflotApiBaseUrl() || "/api/infoflot").replace(/\/$/, "");
  return `${base}/ship-scheme/?url=${encodeURIComponent(url)}`;
}

async function fetchSvgAsText(url) {
  const res = await fetch(proxiedSchemeUrl(url));
  if (!res.ok) throw new Error(`Failed to load SVG: ${res.status}`);
  const text = await res.text();
  if (!text.includes("<svg")) throw new Error("Схема не в формате SVG");
  return text;
}

function getCabinById(cabinsData, cabinId) {
  const list = cabinsData?.cabins;
  if (!list) return undefined;
  if (Array.isArray(list)) {
    return list.find((c) => c?.id == cabinId || c?.cabin_id == cabinId);
  }
  return list[cabinId] ?? list[String(cabinId)];
}

/** Классы свободна/занята вшиваем в строку SVG: иначе любой ререндер с тем же dangerouslySetInnerHTML сбрасывает classList из useEffect. */
function annotateSvgWithCabinAvailability(svgText, cabinsData) {
  if (!svgText || typeof svgText !== "string") return svgText;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText.trim(), "image/svg+xml");
    if (doc.querySelector("parsererror")) return svgText;

    doc.querySelectorAll("[data-cabin-id]").forEach((el) => {
      const cabinId = el.getAttribute("data-cabin-id");
      const cabin = getCabinById(cabinsData, cabinId);
      const isAvailable = cabin?.status === 0;
      el.classList.remove("cabin-free", "cabin-busy");
      el.classList.add(isAvailable ? "cabin-free" : "cabin-busy");
    });

    return new XMLSerializer().serializeToString(doc.documentElement);
  } catch {
    return svgText;
  }
}

const CabinSchemeSelection = ({ ship, cabins, focusCabinId = null, focusSignal = 0 }) => {
  const isDesktop = useMediaQuery({ minWidth: 769 });
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [activeIndex, setActiveIndex] = useState(0);

  // Hover состояние (только для десктопа)
  const [hoveredTypeId, setHoveredTypeId] = useState(null);
  const [hoveredCabinId, setHoveredCabinId] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);

  // Закреплённый попап (работает и на ПК, и на мобильных)
  const [selectedTypeId, setSelectedTypeId] = useState(null);
  const [selectedCabinId, setSelectedCabinId] = useState(null);
  const [selectedAnchorRect, setSelectedAnchorRect] = useState(null);

  const [zoomLevel, setZoomLevel] = useState(isMobile ? 1.0 : 3.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const schemeWrapperRef = useRef(null);
  const svgInnerRef = useRef(null);
  const dragStartRef = useRef(null);
  const hasDraggedRef = useRef(false);
  /** Палуба: не считаем жест паноражей до сдвига > порога — иначе тап/клик даёт micro-move и гасит клик. */
  const panPointerActiveRef = useRef(false);
  const isPanningRef = useRef(false);
  const PAN_THRESHOLD_PX = 12;
  /** Для toggle по тапу без устаревшего замыкания */
  const selectedCabinIdRef = useRef(null);
  /** Тап уже обработан в pointerup — гасим следующий синтетический click */
  const suppressNextClickFromTouchRef = useRef(false);

  const [inlineSvgContent, setInlineSvgContent] = useState(null);
  const [svgLoadError, setSvgLoadError] = useState(null);
  const [svgNaturalHeight, setSvgNaturalHeight] = useState(600);

  // Палубы
  const decks = useMemo(() => {
    const list = ship?.decks ?? [];
    const schemeUrl = schemeSource(ship);
    return list.map((d) => ({
      id: d.id,
      name: d.name,
      position: d.position,
      shipId: d.shipId,
      count: 0,
      deckImage: DEFAULT_DECK_IMAGE,
      schemeSvg: schemeUrl,
    }));
  }, [ship?.decks, ship?.svgScheme?.url, ship?.schemes]);

  const activeDeck = decks[activeIndex] ?? null;

  // Загрузка SVG
  useEffect(() => {
    const scheme = activeDeck?.schemeSvg;
    if (typeof scheme !== "string") {
      setInlineSvgContent(null);
      setSvgLoadError(null);
      return;
    }

    let cancelled = false;
    fetchSvgAsText(scheme)
      .then((text) => !cancelled && setInlineSvgContent(text))
      .catch((err) => !cancelled && setSvgLoadError(err.message));

    return () => { cancelled = true; };
  }, [activeDeck?.schemeSvg]);

  // Сброс панорамы при смене палубы
  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [activeDeck?.schemeSvg]);

  const svgWithAvailability = useMemo(
    () =>
      inlineSvgContent
        ? annotateSvgWithCabinAvailability(inlineSvgContent, cabins)
        : null,
    [inlineSvgContent, cabins],
  );

  // Чтение высоты SVG
  useEffect(() => {
    if (!svgWithAvailability || !svgInnerRef.current) return;
    const svgEl = svgInnerRef.current.querySelector("svg");
    if (!svgEl) return;

    const viewBox = svgEl.getAttribute("viewBox");
    if (viewBox) {
      const [, , , vbHeight] = viewBox.split(/\s+/).map(Number);
      if (vbHeight > 0) setSvgNaturalHeight(vbHeight);
    }
  }, [svgWithAvailability]);

  useEffect(() => {
    selectedCabinIdRef.current = selectedCabinId;
  }, [selectedCabinId]);

  // ====================== ОБРАБОТКА СОБЫТИЙ ======================

  const commitCabinFromElement = (el) => {
    if (!el) return false;
    const categoryId = el.getAttribute("data-categoryid");
    const cabinId = el.getAttribute("data-cabin-id");
    const cabin = cabinId ? getCabinById(cabins, cabinId) : null;
    if (cabin?.status !== 0) return false;

    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    const rect = el.getBoundingClientRect();
    const prev = selectedCabinIdRef.current;

    if (prev != null && String(prev) === String(cabinId)) {
      setSelectedTypeId(null);
      setSelectedCabinId(null);
      setSelectedAnchorRect(null);
    } else {
      setSelectedTypeId(typeId);
      setSelectedCabinId(cabinId);
      setSelectedAnchorRect(rect);
    }
    return true;
  };

  const handlePointerDown = (e) => {
    if (e.button != null && e.button !== 0) return;
    suppressNextClickFromTouchRef.current = false;
    hasDraggedRef.current = false;
    panPointerActiveRef.current = true;
    isPanningRef.current = false;
    const clientX = e.clientX;
    const clientY = e.clientY;

    dragStartRef.current = { clientX, clientY, panX: pan.x, panY: pan.y };
    setIsDragging(false);
  };

  const runPanMove = (e) => {
    if (!panPointerActiveRef.current || !dragStartRef.current) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    const dx = clientX - dragStartRef.current.clientX;
    const dy = clientY - dragStartRef.current.clientY;

    if (!isPanningRef.current) {
      if (
        Math.abs(dx) < PAN_THRESHOLD_PX &&
        Math.abs(dy) < PAN_THRESHOLD_PX
      ) {
        return;
      }
      isPanningRef.current = true;
      hasDraggedRef.current = true;
      setIsDragging(true);
    }

    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const endPanTracking = () => {
    panPointerActiveRef.current = false;
    isPanningRef.current = false;
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handlePointerMove = (e) => {
    if (panPointerActiveRef.current) {
      runPanMove(e);
      if (isPanningRef.current) return;
    }
    if (!isDesktop) return;

    const el = e.target.closest?.("[data-categoryid]") || e.target.closest?.("[data-cabin-id]");
    if (!el) {
      setHoveredTypeId(null);
      setHoveredCabinId(null);
      setAnchorRect(null);
      return;
    }

    const categoryId = el.getAttribute("data-categoryid");
    const cabinId = el.getAttribute("data-cabin-id");
    const cabin = cabinId ? getCabinById(cabins, cabinId) : null;

    if (cabin?.status !== 0) {
      setHoveredTypeId(null);
      setHoveredCabinId(null);
      setAnchorRect(null);
      return;
    }

    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    setHoveredTypeId(typeId);
    setHoveredCabinId(cabinId);
    setAnchorRect(el.getBoundingClientRect());
  };

  const handlePointerLeave = () => {
    if (panPointerActiveRef.current) {
      endPanTracking();
    }
    if (!isDesktop) return;
    setHoveredTypeId(null);
    setHoveredCabinId(null);
    setAnchorRect(null);
  };

  const handlePointerUp = (e) => {
    if (e.button != null && e.button !== 0) return;

    const didPan = hasDraggedRef.current;
    endPanTracking();

    if (didPan) {
      return;
    }

    const isTouchLike =
      e.pointerType === "touch" || e.pointerType === "pen";

    if (isTouchLike) {
      const el =
        e.target?.closest?.("[data-categoryid]") ||
        e.target?.closest?.("[data-cabin-id]");
      if (el && commitCabinFromElement(el)) {
        suppressNextClickFromTouchRef.current = true;
        try {
          e.preventDefault();
        } catch {
          /* passive listener */
        }
        e.stopPropagation();
      }
    }
  };

  const handlePointerCancel = () => {
    hasDraggedRef.current = false;
    endPanTracking();
  };

  // Мышь: надёжный клик (touch/pen обрабатываем в pointerup)
  const handleSchemeClick = (e) => {
    if (suppressNextClickFromTouchRef.current) {
      suppressNextClickFromTouchRef.current = false;
      return;
    }

    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }

    if (e.pointerType === "touch" || e.pointerType === "pen") {
      return;
    }

    const el = e.target.closest?.("[data-categoryid]") || e.target.closest?.("[data-cabin-id]");
    if (!el) return;

    if (!commitCabinFromElement(el)) return;

    e.stopPropagation();
  };

  // Закрытие попапа при клике вне (портал дропдауна — вне ref, не закрываем по клику внутри sheet)
  useEffect(() => {
    const isInsideScheme = (e, wrap) => {
      if (!wrap) return false;
      if (typeof e.composedPath === "function") {
        const path = e.composedPath();
        for (let i = 0; i < path.length; i += 1) {
          const n = path[i];
          if (n === wrap) return true;
          if (n instanceof Node && wrap.contains(n)) return true;
        }
      }
      return e.target instanceof Node && wrap.contains(e.target);
    };

    const handler = (e) => {
      queueMicrotask(() => {
        const wrap = schemeWrapperRef.current;
        if (isInsideScheme(e, wrap)) return;
        setSelectedTypeId(null);
        setSelectedCabinId(null);
        setSelectedAnchorRect(null);
      });
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const popupTypeId = selectedTypeId ?? (isDesktop ? hoveredTypeId : null);
  const popupAnchorRect = selectedAnchorRect ?? (isDesktop ? anchorRect : null);
  const popupCabin = selectedCabinId
    ? getCabinById(cabins, selectedCabinId)
    : (isDesktop && hoveredCabinId ? getCabinById(cabins, hoveredCabinId) : null);

  useEffect(() => {
    if (!focusCabinId || !schemeWrapperRef.current) return;
    const target = schemeWrapperRef.current.querySelector(
      `[data-cabin-id="${String(focusCabinId)}"]`
    );
    if (!target) return;

    const categoryId = target.getAttribute("data-categoryid");
    const cabin = getCabinById(cabins, focusCabinId);
    if (!cabin) return;
    if (cabin?.status !== 0) return;

    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    const rect = target.getBoundingClientRect();

    setSelectedTypeId(typeId);
    setSelectedCabinId(String(focusCabinId));
    setSelectedAnchorRect(rect);
  }, [focusCabinId, focusSignal, cabins, svgWithAvailability]);

  const closePopup = () => {
    setSelectedTypeId(null);
    setSelectedCabinId(null);
    setSelectedAnchorRect(null);
  };

  const closePopupAndScrollToCart = () => {
    closePopup();
    document.getElementById("cruise-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));

  const handlePrev = () => setActiveIndex((prev) => Math.max(prev - 1, 0));
  const handleNext = () => setActiveIndex((prev) => Math.min(prev + 1, decks.length - 1));

  if (!schemeSource(ship)) {
    return (
      <article id="cabin-scheme-selection" className={styled.scheme}>
        <div className={styled.scheme__header}>
          <h2 className={styled.scheme__title}>Схема выбора кают</h2>
          <p className={styled.scheme__desc}>Схема этого теплохода пока недоступна</p>
        </div>
      </article>
    );
  }

  return (
    <article id="cabin-scheme-selection" className={styled.scheme}>
      <div className={styled.scheme__header}>
        <div className={styled.scheme__header_wrapper}>
          <h2 className={styled.scheme__title}>Схема выбора кают</h2>
          <p className={styled.scheme__desc}>
            Вы можете выбрать на одной из палуб подходящую каюту
          </p>
        </div>
      </div>

      <div className={styled.scheme__body}>
        <div className={styled.scheme_image}>
          <div
            ref={schemeWrapperRef}
            className={styled.scheme__image_wrapper}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            onPointerCancel={handlePointerCancel}
            onClick={handleSchemeClick}
            style={{
              cursor: isDragging ? "grabbing" : "grab",
              userSelect: "none",
              height: `${svgNaturalHeight}px`,
            }}
          >
            <div
              ref={svgInnerRef}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
                transformOrigin: "center center",
                transition: isDragging ? "none" : "transform 0.25s ease",
              }}
            >
              {svgWithAvailability ? (
                <div
                  className={styled.scheme__inline_svg}
                  dangerouslySetInnerHTML={{ __html: svgWithAvailability }}
                />
              ) : svgLoadError ? (
                <div className={styled.scheme__error}>Не удалось загрузить схему</div>
              ) : (
                <DeckSvg />
              )}
            </div>

            {/* Попап */}
            {popupCabin && popupAnchorRect && (
              <CabinSchemeModal
                anchorRect={popupAnchorRect}
                cabin={popupCabin}
                shipCabinTypes={ship?.cabinTypes}
                onClose={closePopup}
                onAddToCart={closePopupAndScrollToCart}
              />
            )}

          </div>

          <div className={styled.scheme__image_details}>
            <ul className={styled.designations}>
              <li className={styled.designation}>
                <span
                  className={`${styled.designation__dot} ${styled.designation__dot_free}`}
                  aria-hidden="true"
                />
                <span className={styled.designation__dash}>-</span>
                <p className={styled.designation__desc}>Свободная каюта</p>
              </li>
              <li className={styled.designation}>
                <span
                  className={`${styled.designation__dot} ${styled.designation__dot_busy}`}
                  aria-hidden="true"
                />
                <span className={styled.designation__dash}>-</span>
                <p className={styled.designation__desc}>Занятая каюта</p>
              </li>
              <li className={styled.designation}>
                <span
                  className={`${styled.designation__dot} ${styled.designation__dot_booking}`}
                  aria-hidden="true"
                />
                <span className={styled.designation__dash}>-</span>
                <p className={styled.designation__desc}>Бронь</p>
              </li>
            </ul>

            <div className={styled.scheme__image_controls}>
              <button
                className={`${styled.scheme__image_control} ${styled.zoom__out}`}
                onClick={handleZoomOut}
                disabled={zoomLevel <= 0.5}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M3.125 10H16.875"
                    stroke="#212A33"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                className={`${styled.scheme__image_control} ${styled.zoom__in}`}
                onClick={handleZoomIn}
                disabled={zoomLevel >= 3.0}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M3.125 10H16.875"
                    stroke="#212A33"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 3.125V16.875"
                    stroke="#212A33"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default CabinSchemeSelection;