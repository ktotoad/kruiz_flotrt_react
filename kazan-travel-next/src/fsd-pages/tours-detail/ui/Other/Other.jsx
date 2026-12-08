"use client";

import Cards from "@/widgets/tour-cards";

const Other = () => {
  return (
    <section className="container other ">
      <h2 className="other__title" style={{fontSize: '30px'}}>Другие похожие варианты туров</h2>
      <Cards></Cards>
    </section>
  );
};

export default Other;
