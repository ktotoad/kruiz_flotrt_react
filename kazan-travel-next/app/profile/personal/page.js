import Component from "@/pages/profile/personal/Personal";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("profile", "/profile/personal", {
    title: "Личный кабинет",
  });
}

export default function ProfilePersonalPage() {
  return <Component />;
}
