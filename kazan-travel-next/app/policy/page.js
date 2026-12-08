import Component from "@/pages/policy";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("policy", "/policy", {
    title: "Политика конфиденциальности",
  });
}

export default function PolicyPage() {
  return <Component />;
}
