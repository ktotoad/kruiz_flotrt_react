import Component from "@/pages/regular-trip";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("regular_trip", "/regular_trip", {
    title: "тест рейсов (Agent API)",
    noIndex: true,
  });
}

export default function RegularTripRoute() {
  return <Component />;
}
