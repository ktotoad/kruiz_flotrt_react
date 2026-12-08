import Component from "@/pages/profile/ui/Payment/ui/Payment";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/cruise-checkout", {
    title: "Оформление круиза — оплата",
  });
}

export default function ProfileCruiseCheckoutPaymentPage() {
  return <Component />;
}
