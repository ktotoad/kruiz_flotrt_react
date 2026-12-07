import React, { useState, useRef, useEffect, useMemo } from "react";
import { useMediaQuery } from "react-responsive";

import DeckSvg from "./DeckSvg";
import CabinSchemeModal from "../CabinSchemeModal";

import styled from "./CabinSchemeSelection.module.css";

const DEFAULT_DECK_IMAGE = "/assets/img/cruises/scheme.svg";

async function fetchSvgAsText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load SVG: ${res.status}`);
  return res.text();
}

function getCabinById(cabinsData, cabinId) {
  const list = cabinsData?.cabins;
  if (!list) return undefined;
  if (Array.isArray(list)) {
    return list.find((c) => c?.id == cabinId || c?.cabin_id == cabinId);
  }
  return list[cabinId] ?? list[String(cabinId)];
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

  const [inlineSvgContent, setInlineSvgContent] = useState(null);
  const [svgLoadError, setSvgLoadError] = useState(null);
  const [svgNaturalHeight, setSvgNaturalHeight] = useState(600);

  // Палубы
  const decks = useMemo(() => {
    const list = ship?.decks ?? [];
    const schemeUrl = ship?.svgScheme?.url ?? null;
    return list.map((d) => ({
      id: d.id,
      name: d.name,
      position: d.position,
      shipId: d.shipId,
      count: 0,
      deckImage: DEFAULT_DECK_IMAGE,
      schemeSvg: schemeUrl,
    }));
  }, [ship?.decks, ship?.svgScheme?.url]);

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

  // Подсветка кают
  useEffect(() => {
    const wrapper = schemeWrapperRef.current;
    if (!wrapper || !cabins || !inlineSvgContent) return;

    const elements = wrapper.querySelectorAll("[data-cabin-id]");
    elements.forEach((el) => {
      const cabinId = el.getAttribute("data-cabin-id");
      const cabin = getCabinById(cabins, cabinId);
      const isAvailable = cabin?.status === 0;

      el.classList.remove(styled.free, styled.busy);
      el.classList.add(isAvailable ? styled.free : styled.busy);
    });
  }, [inlineSvgContent, cabins]);

  // Чтение высоты SVG
  useEffect(() => {
    if (!inlineSvgContent || !svgInnerRef.current) return;
    const svgEl = svgInnerRef.current.querySelector("svg");
    if (!svgEl) return;

    const viewBox = svgEl.getAttribute("viewBox");
    if (viewBox) {
      const [, , , vbHeight] = viewBox.split(/\s+/).map(Number);
      if (vbHeight > 0) setSvgNaturalHeight(vbHeight);
    }
  }, [inlineSvgContent]);

  // ====================== ОБРАБОТКА СОБЫТИЙ ======================

  const handlePointerDown = (e) => {
    hasDraggedRef.current = false;
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;

    dragStartRef.current = { clientX, clientY, panX: pan.x, panY: pan.y };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !dragStartRef.current) return;

    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;

    const dx = clientX - dragStartRef.current.clientX;
    const dy = clientY - dragStartRef.current.clientY;

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) hasDraggedRef.current = true;

    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  // Hover только на десктопе
  const handleMouseMove = (e) => {
    if (isDragging) {
      handlePointerMove(e);
      return;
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

  const handleMouseLeave = () => {
    if (isDragging) {
      handlePointerUp();
    }
    if (!isDesktop) return;
    setHoveredTypeId(null);
    setHoveredCabinId(null);
    setAnchorRect(null);
  };

  // Клик / тап (работает на всех устройствах)
  const handleSchemeClick = (e) => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }

    const el = e.target.closest?.("[data-categoryid]") || e.target.closest?.("[data-cabin-id]");
    if (!el) return;

    const categoryId = el.getAttribute("data-categoryid");
    const cabinId = el.getAttribute("data-cabin-id");
    const cabin = cabinId ? getCabinById(cabins, cabinId) : null;

    if (cabin?.status !== 0) return;

    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    const rect = el.getBoundingClientRect();

    if (selectedCabinId === cabinId) {
      // Снять выделение
      setSelectedTypeId(null);
      setSelectedCabinId(null);
      setSelectedAnchorRect(null);
    } else {
      setSelectedTypeId(typeId);
      setSelectedCabinId(cabinId);
      setSelectedAnchorRect(rect);
    }
  };

  // Закрытие попапа при клике вне
  useEffect(() => {
    const handler = (e) => {
      if (schemeWrapperRef.current?.contains(e.target)) return;
      setSelectedTypeId(null);
      setSelectedCabinId(null);
      setSelectedAnchorRect(null);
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
    if (!focusSignal) return;
    console.log("[CabinSchemeSelection] focus signal received", {
      focusCabinId,
      focusSignal,
      hasWrapper: !!schemeWrapperRef.current,
      hasInlineSvg: !!inlineSvgContent,
    });
  }, [focusSignal, focusCabinId, inlineSvgContent]);

  useEffect(() => {
    if (!focusCabinId || !schemeWrapperRef.current) return;
    const target = schemeWrapperRef.current.querySelector(
      `[data-cabin-id="${String(focusCabinId)}"]`
    );
    if (!target) {
      console.log("[CabinSchemeSelection] target by data-cabin-id not found", {
        focusCabinId,
      });
      return;
    }

    const categoryId = target.getAttribute("data-categoryid");
    const cabin = getCabinById(cabins, focusCabinId);
    if (!cabin) {
      console.log("[CabinSchemeSelection] cabin object not found in cabins data", {
        focusCabinId,
      });
      return;
    }
    if (cabin?.status !== 0) {
      console.log("[CabinSchemeSelection] cabin is not available for popup", {
        focusCabinId,
        status: cabin?.status,
      });
      return;
    }

    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    const rect = target.getBoundingClientRect();

    console.log("[CabinSchemeSelection] opening popup by focus", {
      focusCabinId,
      categoryId,
      resolvedTypeId: typeId,
      resolvedCabinId: cabin?.id ?? cabin?.cabin_id ?? null,
    });

    setSelectedTypeId(typeId);
    setSelectedCabinId(String(focusCabinId));
    setSelectedAnchorRect(rect);
  }, [focusCabinId, focusSignal, cabins, inlineSvgContent]);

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

  if (!decks.length || !ship?.svgScheme?.url) return null;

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
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleSchemeClick}
            onMouseDown={handlePointerDown}
            onMouseUp={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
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
              {inlineSvgContent ? (
                <div
                  className={styled.scheme__inline_svg}
                  dangerouslySetInnerHTML={{ __html: inlineSvgContent }}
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