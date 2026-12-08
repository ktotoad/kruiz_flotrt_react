import Home from "@/pages/home";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("index", "/", {
    title: "Туры, круизы, отдых",
    description: "Подбор туров и круизов по выгодным ценам.",
  });
}

export default function HomePage() {
  return <Home />;
}
