import Component from "@/pages/avia-search";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("avia-search", "/avia-search", {
    title: "Авиабилеты",
  });
}

export default function AviaSearchPage() {
  return <Component />;
}
