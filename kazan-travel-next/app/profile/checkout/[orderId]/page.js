import Component from "@/pages/profile/ui/PersonalData/PersonalData";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/checkout", {
    title: "Оформление тура",
  });
}

export default function ProfileCheckoutPage() {
  return <Component />;
}
