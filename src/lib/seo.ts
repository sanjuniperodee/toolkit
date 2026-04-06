import type { Metadata } from "next";
import { toolPublicAbsoluteUrl } from "@/lib/paths";
import type { ToolSlug } from "@/lib/site-config";
import { getRootDomainFromEnv, SITE_TOOLS, TOOL_SUBDOMAINS } from "@/lib/site-config";

export function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_ORIGIN?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function metadataBaseUrl(): URL {
  return new URL(siteOrigin());
}

export function isProductionCanonical(): boolean {
  const o = process.env.NEXT_PUBLIC_SITE_ORIGIN || "";
  return Boolean(o) && !o.includes("localhost") && !o.includes("127.0.0.1");
}

export function buildToolMetadata(opts: {
  title: string;
  description: string;
  keywords: string[];
  slug: ToolSlug;
  rest?: string[];
}): Metadata {
  const { title, description, keywords, slug, rest } = opts;
  const canonicalUrl = toolPublicAbsoluteUrl(slug, rest ?? []);
  const useCanonical = isProductionCanonical();
  const base = metadataBaseUrl();

  return {
    metadataBase: metadataBaseUrl(),
    title,
    description,
    keywords,
    authors: [{ name: "ToolKit" }],
    robots: { index: true, follow: true },
    alternates: useCanonical ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: useCanonical ? canonicalUrl : `${base}/sites/${slug}${rest?.length ? `/${rest.join("/")}` : ""}`,
      siteName: "ToolKit",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function organizationJsonLd() {
  const domain = getRootDomainFromEnv();
  const url = siteOrigin().replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: "ToolKit",
    alternateName: `Онлайн-инструменты ${domain}`,
    url: `${url}/`,
    logo: `${url}/favicon.ico`,
    description:
      "Бесплатные онлайн-конвертеры и утилиты: изображения, PDF, документы, видео, аудио, OCR, QR-коды и калькуляторы.",
  };
}

export function websiteJsonLd() {
  const url = siteOrigin().replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}#website`,
    name: "ToolKit",
    url: `${url}/`,
    inLanguage: "ru-RU",
    publisher: { "@id": `${url}#organization` },
  };
}

/** Каталог инструментов на главной — ItemList для расширенного сниппета. */
export function toolCatalogItemListJsonLd(): Record<string, unknown> {
  const base = siteOrigin().replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Каталог онлайн-инструментов",
    numberOfItems: TOOL_SUBDOMAINS.length,
    itemListElement: TOOL_SUBDOMAINS.map((slug, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: SITE_TOOLS[slug].name,
      url: `${base}/sites/${slug}`,
      description: SITE_TOOLS[slug].description,
    })),
  };
}

export function faqPageJsonLd(
  items: readonly { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
): Record<string, unknown> {
  const base = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${base}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}
