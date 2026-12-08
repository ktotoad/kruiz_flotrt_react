"use client";

import { useEffect } from 'react';
import { Link } from '@/shared/lib/router';

const NotFoundPage = () => {
  useEffect(() => {
    document.title = '404 — Страница не найдена';
    return () => {
      document.title = '';
    };
  }, []);

  return (
    <div className="container flex flex-col items-center justify-center min-h-[60vh] py-16">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-[#212A33] mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Страница не найдена</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center h-[52px] px-6 rounded-[18px] font-medium text-[16px] bg-[#F3F7FA] hover:bg-[#E8EDF2] text-[#212A33] transition-colors"
        >
          На главную
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
