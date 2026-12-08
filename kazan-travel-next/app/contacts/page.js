import Component from "@/pages/contacts";
import { generatePageMetadata } from "@/shared/lib/seo/pageMetadata";

export async function generateMetadata() {
  return generatePageMetadata("contacts", "/contacts", {
    title: "Контакты",
  });
}

export default function ContactsPage() {
  return <Component />;
}
