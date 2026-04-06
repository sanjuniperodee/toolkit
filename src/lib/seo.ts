import type { Metadata } from "next";
import type { ToolSlug } from "@/lib/site-config";
import { getRootDomainFromEnv, toolCanonicalUrl } from "@/lib/site-config";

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
  const canonical = isProductionCanonical()
    ? toolCanonicalUrl(slug, rest ?? [])
    : undefined;
  const base = metadataBaseUrl();

  return {
    metadataBase: metadataBaseUrl(),
    title,
    description,
    keywords,
    authors: [{ name: getRootDomainFromEnv() }],
    robots: { index: true, follow: true },
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: canonical ?? `${base}/sites/${slug}${rest?.length ? `/${rest.join("/")}` : ""}`,
      siteName: `Инструменты · ${getRootDomainFromEnv()}`,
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
  const url = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: `Онлайн-инструменты ${domain}`,
    url,
    description:
      "Бесплатные онлайн-конвертеры и утилиты: изображения, PDF, документы, видео, аудио, OCR, QR-коды и калькуляторы.",
  };
}

export function websiteJsonLd() {
  const url = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Онлайн-инструменты и конвертеры",
    url,
    inLanguage: "ru-RU",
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
