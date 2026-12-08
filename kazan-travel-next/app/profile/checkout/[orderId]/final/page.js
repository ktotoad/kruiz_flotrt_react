import Component from "@/pages/profile/ui/Final/Final";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/checkout", {
    title: "Оформление тура — завершение",
  });
}

export default function ProfileCheckoutFinalPage() {
  return <Component />;
}
