import Component from "@/pages/cruises-detail";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("cruises", "/cruises", {
    title: "Круиз",
  });
}

export default function CruiseDetailPage() {
  return <Component />;
}
