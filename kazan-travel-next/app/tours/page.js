// import Component from "@/pages/tours";
// import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";
import { redirect } from "next/navigation";

// Туры временно скрыты. Каталог туров не открываем, остаётся поиск круизов.
// export async function generateMetadata() {
//   return generatePageMetadata("tours", "/tours", {
//     title: "Туры",
//   });
// }

export default function ToursPage() {
  redirect("/cruises");
}
