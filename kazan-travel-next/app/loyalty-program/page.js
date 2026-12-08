import Component from "@/pages/loyalty-program";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("loyalty-program", "/loyalty-program", {
    title: "Программа лояльности",
    description:
      "Накапливайте бонусы за туры и круизы на Куда.ру и используйте их при следующих покупках.",
  });
}

export default function LoyaltyProgramPage() {
  return <Component />;
}
