import Component from "@/pages/hotel-view";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("hotel", "/hotel", {
    title: "Отель",
  });
}

export default function HotelPage() {
  return <Component />;
}
