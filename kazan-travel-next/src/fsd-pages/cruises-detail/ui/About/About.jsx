"use client";

import React, { useState, useMemo, useRef } from "react";
import { cleanCruiseHtml } from "@/shared/utils/cruiseDetailUtils.jsx";
import DetailHeroGallerySlider from "@/shared/ui/DetailHeroGallerySlider";
import styled from "./About.module.css";

const About = ({ images = [], description = "" }) => {
  const cleanedDescription = useMemo(
    () => cleanCruiseHtml(description),
    [description],
  );

  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef(null);

  // Разделяем текст: предпросмотр = только первая секция («О лайнере»)
  const { previewText, fullText } = useMemo(() => {
    if (!cleanedDescription) {
      return { previewText: "", fullText: "" };
    }

    // Разбиваем по заголовкам <h3 className="cruiseDetailDescSectionTitle">
    const parts = cleanedDescription.split(
      /(<h3 className="cruiseDetailDescSectionTitle">.*?<\/h3>)/gi,
    );

    let preview = "";
    let i = 0;

    // Берём всё до первого заголовка + сам первый заголовок + текст после него до второго заголовка
    while (i < parts.length) {
      preview += parts[i];

      // Если нашли первый заголовок — добавляем текст после него, но до второго
      if (parts[i].includes('<h3 className="cruiseDetailDescSectionTitle">')) {
        i++;
        while (
          i < parts.length &&
          !parts[i].includes('<h3 className="cruiseDetailDescSectionTitle">')
        ) {
          preview += parts[i];
          i++;
        }
        break; // останавливаемся после первой секции
      }
      i++;
    }

    // Всё остальное — скрытая часть
    const remaining = parts.slice(i).join("").trim();

    return {
      previewText: preview.trim(),
      fullText: remaining,
    };
  }, [cleanedDescription]);


  const toggleExpand = () => setIsExpanded((prev) => !prev);

  return (
    <article className={styled.about}>
      <div className={styled.about__header}>
        <h2 className={styled.about__title}>О теплоходе</h2>
      </div>

      <DetailHeroGallerySlider images={images} />

      <div className={styled.about__footer}>
        {/* Предпросмотр: только «О лайнере» */}
        <div
          className={styled.about__description}
          dangerouslySetInnerHTML={{ __html: previewText }}
        />

        {/* Скрытая часть: всё после «О лайнере» */}
        {fullText && (
          <div
            ref={contentRef}
            className={`${styled.hiddenContent} ${isExpanded ? styled.expanded : ""}`}
            dangerouslySetInnerHTML={{ __html: fullText }}
          />
        )}

        {/* Кнопка показывается только если есть скрытый контент */}
        {fullText && (
          <button
            className={`${styled.about__btn_more} ${isExpanded ? styled.expanded : ""}`}
            onClick={toggleExpand}
          >
            {isExpanded ? "Свернуть" : "Развернуть"}
          </button>
        )}
      </div>
    </article>
  );
};

export default About;
