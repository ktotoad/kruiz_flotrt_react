import Component from "@/pages/faq";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("faq", "/faq", {
    title: "Частые вопросы",
  });
}

export default function FaqPage() {
  return <Component />;
}
