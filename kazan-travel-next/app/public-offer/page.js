import Component from "@/pages/public-offer";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("public-offer", "/public-offer", {
    title: "Публичные оферты",
  });
}

export default function PublicOfferPage() {
  return <Component />;
}
