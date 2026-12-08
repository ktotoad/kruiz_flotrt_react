"use client";

import { usePathname } from "next/navigation";
import Header from "@/widgets/header";
import Breadcrumbs from "@/widgets/breadcrumbs";
import Footer from "@/widgets/footer";
import Cookie from "@/widgets/cookie/ui/Cookie";

export default function RootShell({ children }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div className="flex flex-col min-h-screen">
      {/* На главной шапка, крошки и футер скрыты — остаётся поиск как на /cruises */}
      {!isHome && <Header />}
      {!isHome && <Breadcrumbs />}
      <main className="flex-grow">{children}</main>
      {!isHome && <Cookie />}
      {!isHome && <Footer />}
    </div>
  );
}
