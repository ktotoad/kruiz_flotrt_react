import Component from "@/pages/profile/history";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/history", {
    title: "История заказов",
  });
}

export default function ProfileHistoryPage() {
  return <Component />;
}
