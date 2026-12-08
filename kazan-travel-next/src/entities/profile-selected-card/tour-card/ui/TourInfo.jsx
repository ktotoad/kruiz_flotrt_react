"use client";

import React from 'react';

const TourInfo = ({ description, reviewsCount }) => {
  return (
    <div className="card__info-body">
      <p className="card__info-boy-text">{description}</p>
    </div>
  );
};

export default TourInfo;