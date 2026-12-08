"use client";

import styled from './Legal.module.css'

const Legal = () => {
  return (
    <section className={`${styled.legal} container`}>
      <h1 className={styled.legal__title}>Политика конфиденциальности</h1>
      <div className={styled.legal__content}>
        <p className={styled.legal__text}>
          Lorem ipsum dolor, sit amet consectetur adipisicing elit. Quidem
          fugiat dolor, provident magnam at explicabo quo iusto corrupti facere,
          nostrum numquam nam minus! Earum voluptates reprehenderit odit,
          molestiae ea non obcaecati delectus harum veniam deserunt, eligendi,
          nam aperiam iusto atque nobis mollitia? Nemo, minus. Iusto amet
          quibusdam quisquam eum quos, omnis pariatur assumenda recusandae
          tempora, ullam consequuntur? Cum aspernatur tenetur ad dicta quisquam
          necessitatibus saepe aperiam consectetur fugiat quae eum ab voluptates
          provident esse culpa vitae, accusamus odit nesciunt eveniet eaque
          laborum repudiandae sint! Facilis libero laudantium quis qui officia
          aliquid aperiam quos praesentium optio veniam nam, ad unde excepturi?
        </p>
      </div>
    </section>
  );
};

export default Legal;
