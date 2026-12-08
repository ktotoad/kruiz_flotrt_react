import Component from "@/pages/profile/ui/PersonalData/PersonalData";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/cruise-checkout", {
    title: "Оформление круиза",
  });
}

export default function ProfileCruiseCheckoutPage() {
  return <Component />;
}
