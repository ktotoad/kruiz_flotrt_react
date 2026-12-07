import { lazy, Suspense, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Header from '@/widgets/header';
import Breadcrumbs from '@/widgets/breadcrumbs/';
import Cookie from '../widgets/cookie/ui/Cookie';
import Footer from '@/widgets/footer';

// Главные страницы
import Home from '@/pages/home';
const Tours = lazy(() => import('@/pages/tours'));
const ToursDetail = lazy(() => import('@/pages/tours-detail'));
const Cruises = lazy(() => import('@/pages/cruises'));
const CruisesDetail = lazy(() => import('@/pages/cruises-detail'));
const HotelView = lazy(() => import('@/pages/hotel-view'));
const HotelSearch = lazy(() => import('@/pages/hotel-search'));
const AviaSearch = lazy(() => import('@/pages/avia-search'));
const NewsPage = lazy(() => import('@/pages/news'));
const NewsDetail = lazy(() => import('@/pages/news-detail'));
const FAQPage = lazy(() => import('@/pages/faq'));
const Contacts = lazy(() => import('@/pages/contacts'));
const RequisitesPage = lazy(() => import('@/pages/requisites'));
const Policy = lazy(() => import('@/pages/policy'));
const PublicOffer = lazy(() => import('@/pages/public-offer'));
const ThirdParties = lazy(() => import('@/pages/third-parties'));
const RecommendationTechnologies = lazy(() =>
  import('@/pages/recommendation-technologies'),
);
const Stock = lazy(() => import('@/pages/stock'));
const Support = lazy(() => import('@/pages/support'));
const LoginPage = lazy(() => import('@/pages/login'));
const Favorites = lazy(() => import('@/pages/favorites'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));

// Профиль и вложенные
const Profile = lazy(() => import('@/pages/profile'));
const Personal = lazy(() => import('@/pages/profile/personal/Personal'));
const History = lazy(() => import('@/pages/profile/history'));
const HistoryView = lazy(() => import('@/pages/profile/history-view'));
const Trips = lazy(() => import('@/pages/profile/trips'));
const SelectedEntities = lazy(() => import('@/pages/profile/ui/SelectedEntities/SelectedEntities'));
const SelectedCruises = lazy(() => import('@/pages/profile/ui/SelectedCruises/SelectedCruises'));
const CruiseHistoryView = lazy(() => import('@/pages/profile/history-view/ui/CruiseHistoryView'));

// Оформление и этапы
const Checkout = lazy(() => import('@/pages/profile/checkout/Checkout'));
const CruiseCheckout = lazy(() => import('@/pages/profile/cruise-checkout/CruiseCheckout'));
const PersonalData = lazy(() => import('@/pages/profile/ui/PersonalData/PersonalData'));
const Services = lazy(() => import('@/pages/profile/ui/Services/Services'));
const Payment = lazy(() => import('@/pages/profile/ui/Payment/ui/Payment'));
const Final = lazy(() => import('@/pages/profile/ui/Final/Final'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const DEFAULT_TITLE = 'kazan-travel';

/**
 * Загружает SEO-данные по текущему пути и обновляет document.title и meta-теги.
 * Запрос выполняется при каждом изменении пути.
 */
function PageSEOUpdater() {
  const { pathname } = useLocation();
  const pageId = pathname === '/' ? 'index' : (pathname.split('/').filter(Boolean)[0] || 'index');

  useEffect(() => {
    fetch(`/api/pages/${pageId}/`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.title) {
          document.title = data.title;
        } else {
          document.title = DEFAULT_TITLE;
        }
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute('content', data?.description || '');
        const kw = document.querySelector('meta[name="keywords"]');
        if (kw) kw.setAttribute('content', data?.keywords || '');
      })
      .catch(() => {
        document.title = DEFAULT_TITLE;
      });
  }, [pageId]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}


function App() {
  return (
    <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <PageSEOUpdater />
        <ScrollToTop />
        <div className="flex flex-col min-h-screen">
          <Header />
          <Breadcrumbs/>
          <main className="flex-grow">
        
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/tours" element={<Tours />} />
                <Route path="/tours/:id" element={<ToursDetail />} />
                <Route path="/cruises" element={<Cruises />} />
                <Route path="/cruises/:id" element={<CruisesDetail />} />
                <Route path="/hotel/:id" element={<HotelView />} />
                <Route path="/hotel-search/:id" element={<HotelSearch />} />
                <Route path="/avia-search/:id" element={<AviaSearch />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/news/:id" element={<NewsDetail />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/policy" element={<Policy />} />
                <Route path="/public-offer" element={<PublicOffer />} />
                <Route path="/third-parties" element={<ThirdParties />} />
                <Route
                  path="/recommendation-technologies"
                  element={<RecommendationTechnologies />}
                />
                <Route
                  path="/legal"
                  element={<Navigate to="/recommendation-technologies" replace />}
                />
                <Route path="/stock" element={<Stock />} />
                <Route path="/support" element={<Support />} />

                <Route path="/requisites" element={<RequisitesPage />} />
                <Route path="/favorites" element={<Favorites />} />

                <Route path="/profile" element={<Profile />}>
                  <Route index element={<Navigate to="personal" replace />} />
                  <Route path="personal" element={<Personal />} />
                  <Route path="history" element={<History />} />
                  <Route path="history/cruise/:orderId" element={<CruiseHistoryView />} />
                  <Route path="history/:id" element={<HistoryView />} />
                  <Route path="trips" element={<Trips />}>
                    <Route
                      path="tours"
                      element={<SelectedEntities title="Выбранные зарубежные туры" />}
                    />
                    <Route
                      path="cruise"
                      element={<SelectedCruises />}
                    />
                  </Route>

                  <Route path="checkout" element={<Navigate to="/profile" replace />} />
                  <Route path="checkout/:orderId" element={<Checkout />}>
                    <Route index element={<PersonalData />} />
                    <Route path="services" element={<Services />} />
                    <Route path="payment" element={<Payment />} />
                    <Route path="final" element={<Final />} />
                  </Route>
                  <Route path="cruise-checkout" element={<Navigate to="/profile" replace />} />
                  <Route path="cruise-checkout/:orderId" element={<CruiseCheckout />}>
                    <Route index element={<PersonalData />} />
                    <Route path="services" element={<Services />} />
                    <Route path="payment" element={<Payment />} />
                    <Route path="final" element={<Final />} />
                  </Route>
                </Route>

                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
           
          </main>
          <Cookie/>
          <Footer />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;