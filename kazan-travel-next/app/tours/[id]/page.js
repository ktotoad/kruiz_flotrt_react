// import Component from "@/pages/tours-detail";
// import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";
import { redirect } from "next/navigation";

// Карточка тура временно скрыта вместе с каталогом туров.
// export async function generateMetadata() {
//   return generatePageMetadata("tours", "/tours", {
//     title: "Тур",
//   });
// }

export default function TourDetailPage() {
  redirect("/cruises");
}
