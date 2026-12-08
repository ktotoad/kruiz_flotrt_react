import Component from "@/pages/cruises";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("cruises", "/cruises", {
    title: "Круизы",
  });
}

export default function CruisesPage() {
  return <Component />;
}
