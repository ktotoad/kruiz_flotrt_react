import Component from "@/pages/profile/ui/Services/Services";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/cruise-checkout", {
    title: "Оформление круиза — услуги",
  });
}

export default function ProfileCruiseCheckoutServicesPage() {
  return <Component />;
}
