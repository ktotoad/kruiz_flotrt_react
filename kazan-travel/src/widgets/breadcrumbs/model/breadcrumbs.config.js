export const breadcrumbConfig = [
  { path: '/', label: 'Главная' },
  { path: '/tours', label: 'Туры' },
  { path: '/tours/:id', label: 'Детали тура' },

  { path: '/cruises', label: 'Круизы' },
  { path: '/cruises/:id', label: 'Детали круиза' },

  { path: '/news', label: 'Новости' },
  { path: '/news/:id', label: 'Новость' },

  { path: '/favorites', label: 'Избранное' },
  { path: '/contacts', label: 'Контакты' },
  { path: '/policy', label: 'Политика конфиденциальности' },
  { path: '/public-offer', label: 'Публичные оферты' },
  { path: '/third-parties', label: 'Перечень третьих лиц' },
  { path: '/recommendation-technologies', label: 'Правила рекомендательных технологий' },
  { path: '/stock', label: 'Акции' },
  { path: '/faq', label: 'Частые вопросы' },

  { path: '/profile', label: 'Профиль' },
  { path: '/profile/personal', label: 'Личные данные' },
  { path: '/profile/history', label: 'История' },
  { path: '/profile/history/:id', label: 'Просмотр заказа' },

  { path: '/profile/trips', label: 'Мои поездки' },

  { path: '/profile/checkout/:orderId', label: 'Оформление' },
  { path: '/profile/checkout/:orderId/services', label: 'Услуги' },
  { path: '/profile/checkout/:orderId/payment', label: 'Оплата' },
  { path: '/profile/checkout/:orderId/final', label: 'Завершение' },
];