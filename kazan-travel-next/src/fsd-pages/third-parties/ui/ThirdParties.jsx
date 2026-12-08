"use client";

import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalDocParagraphs } from "@/shared/ui/legal-doc";
import styled from "@/shared/ui/legal-doc/LegalDoc.module.css";
import { THIRD_PARTIES_LIST1_PARAGRAPHS } from "../content/thirdPartiesList1Paragraphs";
import { THIRD_PARTIES_LIST2_PARAGRAPHS } from "../content/thirdPartiesList2Paragraphs";

const ThirdParties = () => {
  const list1Body = THIRD_PARTIES_LIST1_PARAGRAPHS.slice(1);
  const list2Body = THIRD_PARTIES_LIST2_PARAGRAPHS.slice(1);

  return (
    <>
      <Helmet>
        <title>Перечень третьих лиц</title>
        <meta
          name="description"
          content="Перечень третьих лиц, которым может осуществляться передача персональных данных субъекта при оказании услуг ООО «КУДА.РУ»."
        />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://kuda.ru/third-parties" />
        <meta property="og:title" content="Перечень третьих лиц" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://kuda.ru/third-parties" />
        <meta property="og:locale" content="ru_RU" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Helmet>

      <section className={`${styled.doc} container`}>
        <h1 className={styled.doc__h1}>Перечень третьих лиц</h1>
        <p className={styled.doc__meta}>
          Передача персональных данных третьим лицам в случаях, предусмотренных
          договором и согласием субъекта персональных данных.
        </p>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>
            Перечень по договору на оказание услуг (бронирование, перевозчики и
            смежные операции)
          </h2>
          <h3 className={styled.doc__h3}>
            {THIRD_PARTIES_LIST1_PARAGRAPHS[0]}
          </h3>
          <LegalDocParagraphs paragraphs={list1Body} />
        </article>

        <article className={styled.doc__section}>
          <h2 className={styled.doc__h2}>
            Перечень по сопровождению сайта, коммуникациям и обработке обращений
          </h2>
          <h3 className={styled.doc__h3}>
            {THIRD_PARTIES_LIST2_PARAGRAPHS[0]}
          </h3>
          <LegalDocParagraphs paragraphs={list2Body} />
        </article>
      </section>
    </>
  );
};

export default ThirdParties;
