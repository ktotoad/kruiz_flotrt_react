import Component from "@/pages/favorites";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("favorites", "/favorites", {
    title: "Избранное",
  });
}

export default function FavoritesPage() {
  return <Component />;
}
