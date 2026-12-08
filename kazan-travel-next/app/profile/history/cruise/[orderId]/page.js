import Component from "@/pages/profile/history-view/ui/CruiseHistoryView";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/history/cruise", {
    title: "Заказ круиза",
  });
}

export default function ProfileCruiseHistoryPage() {
  return <Component />;
}
