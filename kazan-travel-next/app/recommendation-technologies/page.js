import Component from "@/pages/recommendation-technologies";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("recommendation-technologies", "/recommendation-technologies", {
    title: "Правила рекомендательных технологий",
  });
}

export default function RecommendationTechnologiesPage() {
  return <Component />;
}
