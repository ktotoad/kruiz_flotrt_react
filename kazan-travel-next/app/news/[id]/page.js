import Component from "@/pages/news-detail";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("news", "/news", {
    title: "Новость",
  });
}

export default function NewsDetailPage() {
  return <Component />;
}
