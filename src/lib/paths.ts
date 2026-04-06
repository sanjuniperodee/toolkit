import { getRootDomainFromEnv, type ToolSlug } from "@/lib/site-config";

function useToolSubpath(): boolean {
  const origin = process.env.NEXT_PUBLIC_SITE_ORIGIN || "";
  return (
    process.env.NEXT_PUBLIC_USE_SUBPATH === "true" ||
    !process.env.NEXT_PUBLIC_SITE_ORIGIN ||
    origin.includes("localhost") ||
    origin.includes("127.0.0.1")
  );
}

/** Ссылки на инструменты: в dev — /sites/..., в проде — https://{slug}.{root}/... */
export function toolHref(slug: ToolSlug, rest: string[] = []): string {
  const root = getRootDomainFromEnv();
  if (useToolSubpath()) {
    return `/sites/${slug}${rest.length ? `/${rest.join("/")}` : ""}`;
  }

  const path = rest.length ? `/${rest.join("/")}` : "/";
  return `https://${slug}.${root}${path}`;
}

/**
 * Абсолютный публичный URL страницы инструмента (каноникал, OG, JSON-LD).
 * Согласован с {@link toolHref}: при поддоменах — https://slug.domain/…, иначе origin + /sites/…
 */
export function toolPublicAbsoluteUrl(
  slug: ToolSlug,
  rest: string[] = [],
): string {
  const origin = (process.env.NEXT_PUBLIC_SITE_ORIGIN || "").replace(
    /\/$/,
    "",
  );
  const root = getRootDomainFromEnv();
  const path = `/sites/${slug}${rest.length ? `/${rest.join("/")}` : ""}`;

  if (useToolSubpath()) {
    const base = origin || "http://localhost:3000";
    return `${base}${path}`;
  }

  const suffix = rest.length ? `/${rest.join("/")}` : "";
  return `https://${slug}.${root}${suffix || "/"}`;
}
