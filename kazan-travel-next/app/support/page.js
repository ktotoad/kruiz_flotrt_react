import Component from "@/pages/support";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("support", "/support", {
    title: "Поддержка",
  });
}

export default function SupportPage() {
  return <Component />;
}
