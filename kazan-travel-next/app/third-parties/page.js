import Component from "@/pages/third-parties";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("third-parties", "/third-parties", {
    title: "Перечень третьих лиц",
  });
}

export default function ThirdPartiesPage() {
  return <Component />;
}
