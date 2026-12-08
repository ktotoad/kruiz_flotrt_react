import Component from "@/pages/profile/ui/SelectedEntities/SelectedEntities";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/trips/tours", {
    title: "Мои поездки (туры)",
  });
}

export default function ProfileTripsToursPage() {
  return <Component />;
}
