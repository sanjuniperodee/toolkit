import { getRootDomainFromEnv, type ToolSlug } from "@/lib/site-config";

/** Ссылки на инструменты: в dev — /sites/..., в проде — https://{slug}.{root}/... */
export function toolHref(slug: ToolSlug, rest: string[] = []): string {
  const origin = process.env.NEXT_PUBLIC_SITE_ORIGIN || "";
  const root = getRootDomainFromEnv();
  const useSubpath =
    process.env.NEXT_PUBLIC_USE_SUBPATH === "true" ||
    !process.env.NEXT_PUBLIC_SITE_ORIGIN ||
    origin.includes("localhost") ||
    origin.includes("127.0.0.1");

  if (useSubpath) {
    return `/sites/${slug}${rest.length ? `/${rest.join("/")}` : ""}`;
  }

  const path = rest.length ? `/${rest.join("/")}` : "/";
  return `https://${slug}.${root}${path}`;
}
