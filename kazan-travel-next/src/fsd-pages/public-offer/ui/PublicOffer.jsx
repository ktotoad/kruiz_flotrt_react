"use client";

import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalDocParagraphs } from "@/shared/ui/legal-doc";
import styled from "@/shared/ui/legal-doc/LegalDoc.module.css";
import { OFFER_SERVICES_PARAGRAPHS } from "../content/offerServicesParagraphs";
import { OFFER_TOURISM_PARAGRAPHS } from "../content/offerTourismParagraphs";

const PublicOffer = () => {
  const servicesTitle = OFFER_SERVICES_PARAGRAPHS[0];
  const servicesMeta = OFFER_SERVICES_PARAGRAPHS.slice(1, 3);
  const servicesBody = OFFER_SERVICES_PARAGRAPHS.slice(3);

  const tourismTitle = OFFER_TOURISM_PARAGRAPHS[0];
  const tourismBody = OFFER_TOURISM_PARAGRAPHS.slice(1);

  return (
    <>
      <Helmet>
        <title>Публичные оферты</title>
        <meta
          name="description"
          content="Публичная оферта о заключении договора на оказание услуг и публичная оферта о реализации туристского продукта ООО «КУДА.РУ»."
        />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://kuda.ru/public-offer" />
        <meta property="og:title" content="Публичные оферты" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://kuda.ru/public-offer" />
        <meta property="og:locale" content="ru_RU" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Helmet>

      <section className={`${styled.doc} container`}>
        <h1 className={styled.doc__h1}>Публичные оферты</h1>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>{servicesTitle}</h2>
          {servicesMeta.map((line, i) => (
            <p key={i} className={i === 1 ? styled.doc__meta : styled.doc__p}>
              {line}
            </p>
          ))}
          <LegalDocParagraphs paragraphs={servicesBody} />
        </article>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>{tourismTitle}</h2>
          <LegalDocParagraphs paragraphs={tourismBody} />
        </article>
      </section>
    </>
  );
};

export default PublicOffer;
