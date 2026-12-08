"use client";

import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalDocParagraphs } from "@/shared/ui/legal-doc";
import styled from "@/shared/ui/legal-doc/LegalDoc.module.css";
import { CONSENT_PARAGRAPHS } from "../content/consentParagraphs";
import { PERSONAL_DATA_PARAGRAPHS } from "../content/personalDataParagraphs";

const Policy = () => {
  const personalBody = PERSONAL_DATA_PARAGRAPHS.slice(2);
  const consentBody = CONSENT_PARAGRAPHS.slice(1);

  return (
    <>
      <Helmet>
        <title>Политика конфиденциальности</title>
        <meta
          name="description"
          content="Политика конфиденциальности и обработка персональных данных."
        />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://kuda.ru/policy" />
        <meta
          property="og:title"
          content="Политика конфиденциальности"
        />
        <meta
          property="og:description"
          content="Политика обработки персональных данных и согласие субъекта персональных данных."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://kuda.ru/policy" />
        <meta property="og:locale" content="ru_RU" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Helmet>

      <section className={`${styled.doc} container`}>
        <h1 className={styled.doc__h1}>Политика конфиденциальности</h1>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>
            Политика обработки персональных данных
          </h2>
          <h3 className={styled.doc__h3}>{PERSONAL_DATA_PARAGRAPHS[0]}</h3>
          <p className={styled.doc__meta}>{PERSONAL_DATA_PARAGRAPHS[1]}</p>
          <LegalDocParagraphs paragraphs={personalBody} />
        </article>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>
            Согласие на обработку и передачу персональных данных
          </h2>
          <LegalDocParagraphs paragraphs={consentBody} />
        </article>
      </section>
    </>
  );
};

export default Policy;
