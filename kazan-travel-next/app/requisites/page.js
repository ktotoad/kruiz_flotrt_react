import Component from "@/pages/requisites";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("requisites", "/requisites", {
    title: "Реквизиты",
  });
}

export default function RequisitesPage() {
  return <Component />;
}
