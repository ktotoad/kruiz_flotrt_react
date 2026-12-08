"use client";

import styled from "./Services.module.css";
import { formatIncludesText } from "@/shared/utils/cruiseDetailUtils";

const Services = ({ includes }) => {
  const formattedIncludes = formatIncludesText(includes);

  return (
    <div className={styled.services}>
      <header className={styled.services__header}>
        <h2 className={styled.services__title}>В стоимость тура входит</h2>
      </header>
      <div
        className={styled.services__text}
        dangerouslySetInnerHTML={{ __html: formattedIncludes }}
      />
    </div>
  );
};

export default Services;
