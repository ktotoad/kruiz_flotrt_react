import Component from "@/pages/profile/history-view";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/history", {
    title: "Заказ",
  });
}

export default function ProfileHistoryViewPage() {
  return <Component />;
}
