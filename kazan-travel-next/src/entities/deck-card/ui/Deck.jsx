"use client";

import styled from "./Deck.module.css";

const Deck = (props) => {
  const { 
    count = 0, 
    name = "Шлюпочная палуба", 
    image = "/assets/img/cruises/scheme.svg", 
    active = false,
    onClick 
  } = props;

  return (
    <article 
      className={`${styled.deck} ${active ? styled.active : ''}`} 
      onClick={onClick}
    >
      <div className={styled.deck__count}>
        <span className={styled.deck__count_value}>{count}</span>
      </div>
      <div className={styled.deck__wrapper}>
        <div className={styled.deck__image}>
          <img 
            src={image} 
            alt={`Палуба ${name}`} 
            className={styled.deck__img} 
          />
        </div>
        <p className={styled.deck__name}>{name}</p>
      </div>
    </article>
  );
};

export default Deck;