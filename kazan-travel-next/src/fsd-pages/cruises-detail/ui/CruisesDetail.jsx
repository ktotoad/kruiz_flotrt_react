"use client";

import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from '@/shared/lib/router';
import { useMediaQuery } from "react-responsive";

import {
  fetchCruise,
  fetchCruiseCabins,
  fetchShip,
} from "@/shared/api/infoflotApi";
import { formatShipImages, formatRouteShort } from "../model/utils";
import { useCabinsStore } from "@/shared/store/useCabinsStore";
import { useFavoritesStore } from "@/shared/store/useFavoritesStore";

import Loader from '@/widgets/loader'
import DetailHeader from "./DetailHeader/DetailHeader";
import DetailHeroGallerySlider from "@/shared/ui/DetailHeroGallerySlider";
import Excursion from "./Excursion/Excursion";
import CabinSchemeSelection from "./CabinSchemeSelection/CabinSchemeSelection";
import CabinSelection from "./CabinSelection/CabinSelection";
import SeaCabinSelection from "./SeaCabinSelection/SeaCabinSelection";
import Reviews from "@/entities/reviews";
import Services from "./Services/Services";
import About from "./About/About";
import Buy from "@/entities/cruise-buy";
import { useToursFilterStore } from "@/widgets/tour-filter/model/store";

import "./CruisesDetail.css";

const CruisesDetail = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const tourAdults = useToursFilterStore((s) => s.filters.adults);
  const { cabinAdults, cabinChildren } = useMemo(() => {
    const aRaw = searchParams.get("adults");
    const cRaw = searchParams.get("children");
    let adults = tourAdults != null && tourAdults >= 1 ? tourAdults : 1;
    if (aRaw != null && aRaw !== "") {
      const n = Number(aRaw);
      if (Number.isFinite(n) && n >= 1) adults = Math.floor(n);
    }
    /** Без `children` в URL не подмешиваем детей из общего фильтра туров — иначе «лишний» ребёнок на карточке круиза. */
    let children = 0;
    if (cRaw != null && cRaw !== "") {
      const n = Number(cRaw);
      if (Number.isFinite(n) && n >= 0) children = Math.floor(n);
    }
    return { cabinAdults: adults, cabinChildren: children };
  }, [searchParams, tourAdults]);
  const { setCabinsData } = useCabinsStore();
  const [schemeFocus, setSchemeFocus] = useState({ cabinId: null, signal: 0 });

  const isSaved = useFavoritesStore((s) => s.isCruiseFavorite(id));
  const toggleCruiseFavorite = useFavoritesStore((s) => s.toggleCruiseFavorite);
  const onSaveToggle = () => {
    toggleCruiseFavorite(id);
  };

  const handleScrollToCabins = (cabinId = null, options = {}) => {
    const preferScheme = options?.preferScheme === true;
    if (cabinId != null) {
      setSchemeFocus((prev) => ({ cabinId, signal: prev.signal + 1 }));
    }

    if (preferScheme || cabinId != null) {
      const schemeSection = document.getElementById("cabin-scheme-selection");
      if (schemeSection) {
        schemeSection.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }

    const section = document.getElementById("cabin-selection");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  // Круиз
  const {
    data: cruise,
    isPending: isCruisePending,
    error: cruiseError,
  } = useQuery({
    queryKey: ["cruise", id],
    queryFn: () => fetchCruise(id),
    staleTime: 30 * 60 * 1000,
    enabled: !!id,
  });

  // Каюты
  const {
    data: cabins,
    isPending: isCabinsPending,
    error: cabinsError,
  } = useQuery({
    queryKey: [
      "cruise-cabins",
      id,
      cruise?.isSeaFormattedCabins,
      cabinAdults,
      cabinChildren,
    ],
    queryFn: async () => {
      const isSea = !!cruise?.isSeaFormattedCabins;
      const cabinParams = isSea
        ? { adults: cabinAdults, children: cabinChildren }
        : {};
      const response = await fetchCruiseCabins(id, isSea, cabinParams);
      setCabinsData(response, isSea, {
        adults: cabinAdults,
        children: cabinChildren,
      });
      return response;
    },
    staleTime: 30 * 60 * 1000,
    enabled: !!cruise?.id,
  });

  // Данные теплохода
  const {
    data: ship,
    isPending: isShipPending,
    error: shipError,
  } = useQuery({
    queryKey: ["ship", cruise?.ship?.id],
    queryFn: () => fetchShip(cruise?.ship?.id),
    staleTime: 30 * 60 * 1000,
    enabled: !!cruise?.ship?.id,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const isLoading = isCruisePending && isCabinsPending && isShipPending;
  const hasError = cruiseError || cabinsError || shipError;
  if (isLoading) return <Loader />;
  // if (hasError) return <span>Error</span>;

  return (
    <main id="page" className="page page-tour">
      <div className="gap-8 mb-32 hotel-header container">
        <DetailHeader
          title={`Круиз · ${cruise?.beautifulName ? cruise?.beautifulName : formatRouteShort(cruise?.routeShort)}`}
          rating={"8,5"}
          ratingCount={0}
          address={"-"}
          distanceToSea={""}
          onSaveToggle={onSaveToggle}
          isSaved={isSaved}
        />
      </div>
      <div className="tour__wrapper container">
        <section className="tour ">
          <DetailHeroGallerySlider images={formatShipImages(ship?.photos)} />
          {isMobile && <Buy cruiseBuyData={cruise} ship={ship} onSelectCabin={handleScrollToCabins} />}
          <Excursion cruise={cruise} />
          <CabinSchemeSelection
            ship={ship}
            cabins={cabins}
            focusCabinId={schemeFocus.cabinId}
            focusSignal={schemeFocus.signal}
          />
          {cruise?.isSeaFormattedCabins ? (
            <SeaCabinSelection ship={ship} />
          ) : (
            <CabinSelection shipCabinTypes={ship?.cabinTypes} />
          )}
          {false && <Reviews />}
          {true && <Services includes={cruise?.include} />}
          <About
            images={formatShipImages(ship?.photos)}
            description={ship?.descriptionBig}
          />
        </section>
        <aside className="details">{!isMobile && <Buy cruiseBuyData={cruise} ship={ship} onSelectCabin={handleScrollToCabins} />}</aside>
      </div>
    </main>
  );
};

export default CruisesDetail;
