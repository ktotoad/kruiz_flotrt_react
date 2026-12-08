import Component from "@/pages/news";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("news", "/news", {
    title: "Новости",
  });
}

export default function NewsPage() {
  return <Component />;
}
