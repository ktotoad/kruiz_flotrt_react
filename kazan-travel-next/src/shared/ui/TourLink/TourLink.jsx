"use client";

/**
 * Ссылка на страницу тура. В основном приложении — React Router Link (SPA).
 * В виджете (когда baseUrl задан) — обычная ссылка на полный URL.
 */
import React from 'react';
import { Link } from '@/shared/lib/router';
import { getBaseUrl } from '@/shared/config/widgetConfig';

/**
 * @param {{ tourId: number|string, children: React.ReactNode, className?: string }}
 */
export const TourLink = ({ tourId, children, className }) => {
  if (tourId == null) {
    return <span className={className}>{children}</span>;
  }

  const baseUrl = getBaseUrl();
  const href = `${baseUrl ? baseUrl.replace(/\/$/, '') : ''}/tours/${tourId}`;

  if (baseUrl) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <Link to={`/tours/${tourId}`} className={className}>
      {children}
    </Link>
  );
};
