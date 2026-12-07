import React from "react";
import styled from "./LegalDoc.module.css";

/**
 * Рендер массива строк из Word как абзацев.
 */
export function LegalDocParagraphs({ paragraphs, classNameP = styled.doc__p }) {
  if (!paragraphs?.length) return null;
  return (
    <>
      {paragraphs.map((text, i) => (
        <p key={i} className={classNameP}>
          {text}
        </p>
      ))}
    </>
  );
}
