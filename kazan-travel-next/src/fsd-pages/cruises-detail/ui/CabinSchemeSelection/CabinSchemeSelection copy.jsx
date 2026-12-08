"use client";

import { useState, useRef, useEffect, useMemo } from "react";

import DeckSvg from "./DeckSvg";
import CabinSchemeModal from "../CabinSchemeModal";

import styled from "./CabinSchemeSelection.module.css";

const DEFAULT_DECK_IMAGE = "/assets/img/cruises/scheme.svg";

/**
 * Загружает SVG по URL и возвращает текст (для инлайн-вставки в DOM).
 * Нужно, чтобы элементы с data-categoryid и data-cabin-id были доступны для попапа.
 */
async function fetchSvgAsText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load SVG: ${res.status}`);
  return res.text();
}

/**
 * Возвращает каюту по id из ответа API (cabins.cabins — объект по id или массив).
 * @param {Object} cabinsData — ответ fetchCruiseCabins: { cabins: { [id]: cabin } | cabin[] }
 * @param {string|number} cabinId
 * @returns {Object|undefined} cabin
 */
function getCabinById(cabinsData, cabinId) {
  const list = cabinsData?.cabins;
  if (!list) return undefined;
  if (Array.isArray(list)) return list.find((c) => c.id == cabinId);
  return list[cabinId] ?? list[String(cabinId)];
}

/**
 * @param {Object} props
 * @param {Object} [props.ship] — данные теплохода (fetchShip): ship.decks, ship.svgScheme
 * @param {Object} [props.cabins] — ответ fetchCruiseCabins: { cabins: { [id]: cabin } }, для попапа по data-cabin-id
 */
const CabinSchemeSelection = ({ ship, cabins }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  /** typeId типа каюты (data-categoryid) для карточки попапа */
  const [hoveredTypeId, setHoveredTypeId] = useState(null);
  /** id каюты (data-cabin-id) для вывода номера каюты в попапе */
  const [hoveredCabinId, setHoveredCabinId] = useState(null);
  /** Rect наведённого блока каюты (viewport) для позиционирования попапа слева/справа */
  const [anchorRect, setAnchorRect] = useState(null);
  /** Закреплённый по клику попап: при клике на блок попап остаётся открытым */
  const [selectedTypeId, setSelectedTypeId] = useState(null);
  const [selectedCabinId, setSelectedCabinId] = useState(null);
  const [selectedAnchorRect, setSelectedAnchorRect] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(3.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const schemeWrapperRef = useRef(null);
  const dragStartRef = useRef(null);
  const hasDraggedRef = useRef(false);
  const [inlineSvgContent, setInlineSvgContent] = useState(null);
  const [svgLoadError, setSvgLoadError] = useState(null);
  const [svgNaturalHeight, setSvgNaturalHeight] = useState(600);
  const svgInnerRef = useRef(null);

  /** Палубы с API: ship.decks. Для UI добавляем deckImage и schemeSvg (одна схема на теплоход — ship.svgScheme). */
  const decks = useMemo(() => {
    console.log("ship inside CabinSchemeSelection: ", ship);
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

  /** Загрузка SVG по URL для текущей палубы и инлайн-вставка в DOM */
  useEffect(() => {
    const scheme = activeDeck?.schemeSvg;
    if (typeof scheme !== "string") {
      setInlineSvgContent(null);
      setSvgLoadError(null);
      return;
    }
    setInlineSvgContent(null);
    setSvgLoadError(null);
    let cancelled = false;
    fetchSvgAsText(scheme)
      .then((text) => {
        if (!cancelled) setInlineSvgContent(text);
      })
      .catch((err) => {
        if (!cancelled) setSvgLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [activeDeck?.schemeSvg]);

  /** Сброс панорамы при смене схемы (другая палуба / перезагрузка) */
  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [activeDeck?.schemeSvg]);

  /** Подсветка блоков схемы по статусу каюты: 0 — доступно (зелёный), иначе — красный */
  useEffect(() => {
    const wrapper = schemeWrapperRef.current;
    if (!wrapper || !cabins) return;
    const elements = wrapper.querySelectorAll("[data-cabin-id]");
    elements.forEach((el) => {
      const cabinId = el.getAttribute("data-cabin-id");
      const cabin = getCabinById(cabins, cabinId);
      const isAvailable = cabin?.status === 0;
      el.classList.remove(styled.free, styled.busy);
      el.classList.add(isAvailable ? styled.free : styled.busy);
    });
  }, [inlineSvgContent, cabins]);

  const handlePrev = () => {
    setActiveIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    setActiveIndex((prev) => Math.min(prev + 1, decks.length - 1));
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.25, 3.0));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.25, 0));
  };

  /** Перетаскивание схемы: при зажатой кнопке мыши двигаем схему */
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    hasDraggedRef.current = false;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  /** Глобальный mouseup, чтобы отпускание кнопки вне области тоже снимало перетаскивание */
  useEffect(() => {
    if (!isDragging) return;
    const onUp = () => handleMouseUp();
    document.addEventListener("mouseup", onUp);
    return () => document.removeEventListener("mouseup", onUp);
  }, [isDragging]);

  const handleMouseMove = (e) => {
    if (isDragging && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.clientX;
      const dy = e.clientY - dragStartRef.current.clientY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) hasDraggedRef.current = true;
      setPan({
        x: dragStartRef.current.panX + dx,
        y: dragStartRef.current.panY + dy,
      });
      return;
    }
    /** Попап только для доступных кают (status === 0); на красные — ничего не показываем */
    const el = e.target.closest?.("[data-categoryid]") ?? e.target.closest?.("[data-cabin-id]");
    if (el) {
      const categoryId = el.getAttribute("data-categoryid");
      const cabinId = el.getAttribute("data-cabin-id");
      const cabin = cabinId != null && cabinId !== "" ? getCabinById(cabins, cabinId) : null;
      const isAvailable = cabin?.status === 0;
      if (!isAvailable) {
        setHoveredTypeId(null);
        setHoveredCabinId(null);
        setAnchorRect(null);
        return;
      }
      const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
      setHoveredTypeId(typeId);
      setHoveredCabinId(cabinId != null && cabinId !== "" ? cabinId : null);
      setAnchorRect(el.getBoundingClientRect());
    } else {
      setHoveredTypeId(null);
      setHoveredCabinId(null);
      setAnchorRect(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredTypeId(null);
    setHoveredCabinId(null);
    setAnchorRect(null);
  };

  // После вставки SVG — читаем её высоту
  useEffect(() => {
    if (!inlineSvgContent || !svgInnerRef.current) return;

    const svgEl = svgInnerRef.current.querySelector('svg');
    if (!svgEl) return;

    // Вариант А: берём viewBox (самый надёжный способ)
    const viewBox = svgEl.getAttribute('viewBox');
    console.log(viewBox)
    if (viewBox) {
      const [, , , vbHeight] = viewBox.split(/\s+/).map(Number);
      if (vbHeight > 0) {
        setSvgNaturalHeight(vbHeight);
        return;
      }
    }

    // Вариант Б: fallback — реальная высота после рендера
    const { height } = svgEl.getBoundingClientRect();
    if (height > 50) { // защита от 0 или мусора
      setSvgNaturalHeight(height);
    }
  }, [inlineSvgContent]);

  /** По клику на блок каюты — закрепить попап (оставить открытым). Повторный клик по той же каюте — снять. Не считаем кликом, если пользователь перетаскивал схему. */
  const handleSchemeClick = (e) => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }
    const el = e.target.closest?.("[data-categoryid]") ?? e.target.closest?.("[data-cabin-id]");
    if (!el) return;
    const categoryId = el.getAttribute("data-categoryid");
    const cabinId = el.getAttribute("data-cabin-id");
    const cabin = cabinId != null && cabinId !== "" ? getCabinById(cabins, cabinId) : null;
    if (cabin?.status !== 0) return;
    const typeId = categoryId ? parseInt(categoryId, 10) : cabin?.type_id ?? null;
    const rect = el.getBoundingClientRect();
    if (selectedCabinId === cabinId) {
      setSelectedTypeId(null);
      setSelectedCabinId(null);
      setSelectedAnchorRect(null);
    } else {
      setSelectedTypeId(typeId);
      setSelectedCabinId(cabinId != null && cabinId !== "" ? cabinId : null);
      setSelectedAnchorRect(rect);
    }
  };

  /** Клик вне схемы — закрыть закреплённый попап */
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

  const hoveredCabin = hoveredCabinId != null ? getCabinById(cabins, hoveredCabinId) : null;
  const selectedCabin = selectedCabinId != null ? getCabinById(cabins, selectedCabinId) : null;
  /** Показывать попап: закреплённый по клику или при наведении */
  const popupTypeId = selectedTypeId ?? hoveredTypeId;
  const popupAnchorRect = selectedAnchorRect ?? anchorRect;
  const popupCabin = selectedCabin ?? hoveredCabin;

  const closePopupAndScrollToCart = () => {
    setSelectedTypeId(null);
    setSelectedCabinId(null);
    setSelectedAnchorRect(null);
    setHoveredTypeId(null);
    setHoveredCabinId(null);
    setAnchorRect(null);
    document.getElementById("cruise-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /** Схема: по URL (инлайн) или заглушка */
  const schemeUrl = activeDeck?.schemeSvg;
  const isSchemeUrl = typeof schemeUrl === "string";
  const renderScheme = () => {
    if (!activeDeck) return null;
    if (isSchemeUrl) {
      if (svgLoadError) {
        return <div className={styled.scheme__error}>Не удалось загрузить схему</div>;
      }
      if (!inlineSvgContent) {
        return <div className={styled.scheme__loading}>Загрузка схемы…</div>;
      }
      return (
        <div
          className={styled.scheme__inline_svg}
          dangerouslySetInnerHTML={{ __html: inlineSvgContent }}
        />
      );
    }
    return <DeckSvg />;
  };

  if (!decks.length || !ship?.svgScheme?.url ) return null;

  return (
    <article className={styled.scheme}>
      <div className={styled.scheme__header}>
        <div className={styled.scheme__header_wrapper}>
          <h2 className={styled.scheme__title}>Схема выбора кают</h2>
          <p className={styled.scheme__desc}>
            Вы можете выбрать на одной из палуб подходящую каюту
          </p>
        </div>

        <div className={styled.slider__controls} style={{display: 'none'}}>
          <button
            onClick={handlePrev}
            className={`${styled.slider__btn} ${styled.slider__prev}`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M12.5752 16.5999L7.14186 11.1666C6.50019 10.5249 6.50019 9.4749 7.14186 8.83324L12.5752 3.3999"
                stroke="#212A33"
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            onClick={handleNext}
            className={`${styled.slider__btn} ${styled.slider__next}`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M7.4248 16.5999L12.8581 11.1666C13.4998 10.5249 13.4998 9.4749 12.8581 8.83324L7.4248 3.3999"
                stroke="white"
                strokeWidth="1.5"
                strokeMiterlimit="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className={styled.scheme__body}>
        <div className={styled.scheme_image}>
          <div
            ref={schemeWrapperRef}
            className={styled.scheme__image_wrapper}
            
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseLeave={(e) => {
              handleMouseLeave(e);
              if (isDragging) handleMouseUp();
            }}
            onClick={handleSchemeClick}
            style={{
              cursor: isDragging ? "grabbing" : "grab",
              userSelect: isDragging ? "none" : "auto",
              height: `${svgNaturalHeight}px`,
            }}
          >
            <div
              ref={svgInnerRef}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
                transformOrigin: "center center",
                transition: isDragging ? "none" : "transform 0.3s ease",
                
              }}
            >
              {renderScheme()}
            </div>
            {popupCabin != null && popupAnchorRect && (
              <CabinSchemeModal
                anchorRect={popupAnchorRect}
                cabin={popupCabin}
                shipCabinTypes={ship?.cabinTypes}
                onClose={closePopupAndScrollToCart}
              />
            )}
          </div>

          <div className={styled.scheme__image_details}>
            <ul className={styled.designations}>
              {/* {Object.entries(cabins?.prices ?? {}).map(([typeId, typeData]) => (
                <li key={typeId} className={styled.designation}>
                  <p className={styled.designation__desc}>
                    Каюта · {typeData?.type_name ?? typeId}
                  </p>
                </li>
              ))} */}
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
