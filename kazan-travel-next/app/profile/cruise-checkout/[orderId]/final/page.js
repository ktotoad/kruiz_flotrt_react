import Component from "@/pages/profile/ui/Final/Final";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/cruise-checkout", {
    title: "Оформление круиза — завершение",
  });
}

export default function ProfileCruiseCheckoutFinalPage() {
  return <Component />;
}
