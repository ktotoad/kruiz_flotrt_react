/**
 * Метаданные страниц Next. Текст берётся из Django `/api/pages/:id/`,
 * если бэкенд недоступен — из запасных title/description страницы.
 */

function siteBase() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:8082";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://127.0.0.1:8082");
  }
}

function internalApiBase() {
  return (process.env.INTERNAL_API_URL || "http://django:8000").replace(/\/$/, "");
}

export function buildMetadata({
  title,
  description,
  keywords,
  canonicalPath = "/",
  metadataBase,
  icons,
} = {}) {
  const base = metadataBase || siteBase();
  let canonical;
  try {
    canonical = new URL(canonicalPath || "/", base).toString();
  } catch {
    canonical = undefined;
  }

  return {
    title,
    description,
    keywords,
    metadataBase: base,
    alternates: canonical ? { canonical } : undefined,
    icons,
    openGraph: {
      title,
      description,
      url: canonical,
    },
  };
}

export async function generatePageMetadata(pageId, canonicalPath, fallback = {}) {
  let remote = null;
  try {
    const response = await fetch(`${internalApiBase()}/api/pages/${pageId}/`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) remote = await response.json();
  } catch {
    remote = null;
  }

  return buildMetadata({
    title: remote?.title || fallback.title,
    description: remote?.description || fallback.description,
    keywords: remote?.keywords || fallback.keywords,
    canonicalPath,
  });
}
