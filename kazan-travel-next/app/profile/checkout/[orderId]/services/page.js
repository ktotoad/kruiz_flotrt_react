import Component from "@/pages/profile/ui/Services/Services";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/checkout", {
    title: "Оформление тура — услуги",
  });
}

export default function ProfileCheckoutServicesPage() {
  return <Component />;
}
