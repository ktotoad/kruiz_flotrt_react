"use client";

import React, { useState, useRef, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { createPortal } from "react-dom";
import styles from "./MobileDropdown.module.css";

const MobileDropdown = ({
  isOpen,
  onClose,
  children,
  title,
  header,
  className = "",
  dropdownFilter = false,
  /** Внутри .content — колонка без собственного скролла (скролл у вложенного flex:1). */
  fillContentHeight = false,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const baseZ = dropdownFilter ? 7000 : 12000;

  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [translateY, setTranslateY] = useState(window.innerHeight);
  const [startY, setStartY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const sheetRef = useRef(null);
  const grabberRef = useRef(null);
  /** Позиция скролла до блокировки body (iOS / тач: overflow:hidden мало). */
  const scrollLockYRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setIsClosing(false);
      setTranslateY(window.innerHeight);
    } else if (isVisible) {
      setIsClosing(true);
    }
  }, [isOpen, isVisible]);

  useEffect(() => {
    if (isVisible && !isClosing && isMobile) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTranslateY(0);
        });
      });
    }
  }, [isVisible, isClosing, isMobile]);

  useEffect(() => {
    if (isClosing) {
      requestAnimationFrame(() => {
        setTranslateY(window.innerHeight);
      });
    }
  }, [isClosing]);

  useEffect(() => {
    if (!isClosing) return;

    const timer = setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      onClose?.();
    }, 450);

    return () => clearTimeout(timer);
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const html = document.documentElement;
    const body = document.body;

    /**
     * Жёсткий lock (position:fixed) нужен в шите «Все фильтры»: иначе на таче
     * скроллится страница под шитом.
     *
     * На детальных (описание каюты и т.п.) тот же приём ломает картинку:
     * при html,body{height:100%} body клипится по вьюпорту — под оверлеем белое,
     * а scrollTo при снятии lock даёт скачок наверх, если scrollY был 0.
     * Для обычных шитов достаточно overflow:hidden без fixed.
     */
    if (dropdownFilter) {
      scrollLockYRef.current =
        window.scrollY ||
        html.scrollTop ||
        body.scrollTop ||
        0;
      const y = scrollLockYRef.current;
      body.style.position = "fixed";
      body.style.top = `-${y}px`;
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
      body.style.overflow = "hidden";
      html.style.overflow = "hidden";

      return () => {
        body.style.position = "";
        body.style.top = "";
        body.style.left = "";
        body.style.right = "";
        body.style.width = "";
        body.style.overflow = "";
        html.style.overflow = "";
        const restoreY = scrollLockYRef.current;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo(0, restoreY);
          });
        });
      };
    }

    // const prevHtmlOverflow = html.style.overflow;
    // const prevBodyOverflow = body.style.overflow;
    // html.style.overflow = "hidden";
    // body.style.overflow = "hidden";

    return () => {
      // html.style.overflow = prevHtmlOverflow;
      // body.style.overflow = prevBodyOverflow;
    };
  }, [isVisible, dropdownFilter]);

  useEffect(() => {
    if (!isVisible || !isMobile) return;

    const grabber = grabberRef.current;
    if (!grabber) return;

    const onTouchStart = (e) => {
      if (isClosing) return;
      e.stopPropagation();
      e.preventDefault();
      setIsDragging(true);
      setStartY(e.touches[0].clientY);
    };

    const onTouchMove = (e) => {
      if (!isDragging || isClosing) return;
      const delta = e.touches[0].clientY - startY;
      setTranslateY(Math.max(delta, 0));
    };

    const onTouchEnd = () => {
      if (!isDragging || isClosing) return;
      setIsDragging(false);
      if (translateY > 120) setIsClosing(true);
      else setTranslateY(0);
    };

    grabber.addEventListener("touchstart", onTouchStart, { passive: false });
    grabber.addEventListener("touchmove", onTouchMove, { passive: false });
    grabber.addEventListener("touchend", onTouchEnd);

    return () => {
      grabber.removeEventListener("touchstart", onTouchStart);
      grabber.removeEventListener("touchmove", onTouchMove);
      grabber.removeEventListener("touchend", onTouchEnd);
    };
  }, [isVisible, isMobile, isDragging, startY, translateY, isClosing]);

  if (!isVisible || !isMobile) return null;

  return createPortal(
    (
      <>
        <div
          className={styles.backdrop}
          onClick={() => setIsClosing(true)}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            opacity: isClosing ? 0 : 1,
            zIndex: baseZ,
          }}
        />

        <div
          ref={sheetRef}
          className={`${styles.sheet} ${className}`}
          style={{
            transform: `translateY(${translateY}px)`,
            height: dropdownFilter ? "92dvh" : "80dvh",
            zIndex: baseZ + 1,
            transition: isDragging
              ? "none"
              : "transform 1s cubic-bezier(0.32, 0.72, 0, 1)",
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div ref={grabberRef} className={styles.grabber}>
            <div className={styles.grabberHandle} />
          </div>

          {header || (title && <h3 className={styles.title}>{title}</h3>)}

          <div
            className={`${styles.content} ${fillContentHeight ? styles.contentFill : ""}`.trim()}
          >
            {children}
          </div>
        </div>
      </>
    ),
    document.body
  );
};

export default MobileDropdown;
