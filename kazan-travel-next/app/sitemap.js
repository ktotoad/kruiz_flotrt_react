const staticRoutes = [
  "",
  "/tours",
  "/cruises",
  "/news",
  "/faq",
  "/contacts",
  "/policy",
  "/public-offer",
  "/third-parties",
  "/recommendation-technologies",
  "/stock",
  "/support",
  "/requisites",
  "/favorites",
  "/login",
  "/profile",
  "/profile/personal",
  "/profile/history",
  "/profile/trips",
];

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kazantravel.ru";
  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: route === "" ? 1 : 0.8,
  }));
}
