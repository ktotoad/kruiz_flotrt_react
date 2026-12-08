import Component from "@/pages/stock";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("stock", "/stock", {
    title: "Акции",
  });
}

export default function StockPage() {
  return <Component />;
}
