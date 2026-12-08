import Component from "@/pages/hotel-search";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("hotel-search", "/hotel-search", {
    title: "Поиск отелей",
  });
}

export default function HotelSearchPage() {
  return <Component />;
}
