import Component from "@/pages/login";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("login", "/login", {
    title: "Вход",
  });
}

export default function LoginPage() {
  return <Component />;
}
