"use client";

import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalDocParagraphs } from "@/shared/ui/legal-doc";
import styled from "@/shared/ui/legal-doc/LegalDoc.module.css";
import { RECOMMENDATION_TECH_PARAGRAPHS } from "../content/recommendationTechParagraphs";

const CANONICAL_PATH = "/recommendation-technologies";

const RecommendationTechnologies = () => {
  const title = RECOMMENDATION_TECH_PARAGRAPHS[0];
  const body = RECOMMENDATION_TECH_PARAGRAPHS.slice(1);

  return (
    <>
      <Helmet>
        <title>Правила рекомендательных технологий</title>
        <meta
          name="description"
          content="Правила применения рекомендательных технологий в соответствии с ФЗ-149."
        />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href={`https://kuda.ru${CANONICAL_PATH}`} />
        <meta
          property="og:title"
          content="Правила рекомендательных технологий"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://kuda.ru${CANONICAL_PATH}`} />
        <meta property="og:locale" content="ru_RU" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Helmet>

      <section className={`${styled.doc} container`}>
        <h1 className={styled.doc__h1}>{title}</h1>
        <LegalDocParagraphs paragraphs={body} />
      </section>
    </>
  );
};

export default RecommendationTechnologies;
