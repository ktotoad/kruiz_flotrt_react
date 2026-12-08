import "./globals.css";
import "@/shared/styles/fonts.css";
import "@/shared/styles/style.css";
import Providers from "./providers";
import ClientShell from "./client-shell";
import { buildMetadata } from "@/shared/lib/seo/pageMetadata";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Туры, круизы, отдых",
  description: "Подбор туров, круизов, авиабилетов и отелей.",
  canonicalPath: "/",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kuda.ru"),
  icons: {
    icon: [{ url: "/assets/img/favicon.png", type: "image/png" }],
    shortcut: "/assets/img/favicon.png",
    apple: "/assets/img/favicon.png",
  },
});

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <Providers>
          <ClientShell>{children}</ClientShell>
        </Providers>
      </body>
    </html>
  );
}
