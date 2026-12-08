import Component from "@/pages/profile/ui/SelectedCruises/SelectedCruises";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/trips/cruise", {
    title: "Мои поездки (круизы)",
  });
}

export default function ProfileTripsCruisePage() {
  return <Component />;
}
