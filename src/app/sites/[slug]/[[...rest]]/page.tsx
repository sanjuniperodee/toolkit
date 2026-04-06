import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Crumb } from "@/components/BreadcrumbNav";
import { SiteShell } from "@/components/SiteShell";
import { ToolRegistry } from "@/components/tools/ToolRegistry";
import {
  breadcrumbJsonLd,
  buildToolMetadata,
  faqPageJsonLd,
} from "@/lib/seo";
import { toolPublicAbsoluteUrl } from "@/lib/paths";
import {
  CALC_BREADCRUMB_LABELS,
  getToolFaqs,
  isToolSlug,
  SITE_TOOLS,
  type ToolSlug,
} from "@/lib/site-config";

type PageProps = {
  params: Promise<{ slug: string; rest?: string[] }>;
};

const CALC_TITLES: Record<string, string> = {
  salary:
    "Калькулятор зарплаты Казахстан — брутто, нетто, ИПН, ОПВ, ОСМС (2026)",
  business:
    "Калькулятор для ИП, ТОО и самозанятых — РНП, КПН, ОСМС, СНР (2026)",
  loan: "Кредитный калькулятор — аннуитет и дифференцированный платёж",
  deposit: "Калькулятор вклада — сложный процент, капитализация",
  bmi: "Калькулятор ИМТ (индекс массы тела) онлайн",
  percent: "Калькулятор процентов от числа онлайн",
  tax: "Калькулятор налога — простой процент от суммы",
};

function buildBreadcrumbs(slug: ToolSlug, rest?: string[]): Crumb[] {
  const items: Crumb[] = [
    { name: "Главная", href: "/" },
    { name: SITE_TOOLS[slug].name, href: `/sites/${slug}` },
  ];
  if (slug === "calc" && rest?.[0]) {
    const label = CALC_BREADCRUMB_LABELS[rest[0]] ?? rest[0];
    items.push({
      name: label,
      href: `/sites/${slug}/${rest.join("/")}`,
    });
  }
  return items;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, rest } = await params;
  if (!isToolSlug(slug)) return {};
  const base = SITE_TOOLS[slug];

  if (slug === "calc" && rest?.[0]) {
    const key = rest[0];
    const title = CALC_TITLES[key] ?? base.title;
    return buildToolMetadata({
      title,
      description: base.description,
      keywords: [...base.keywords, "онлайн калькулятор", key],
      slug,
      rest,
    });
  }

  return buildToolMetadata({
    title: base.title,
    description: base.description,
    keywords: base.keywords,
    slug,
    rest,
  });
}

export default async function SiteToolPage({ params }: PageProps) {
  const { slug, rest } = await params;
  if (!isToolSlug(slug)) notFound();

  const slugTyped = slug as ToolSlug;
  const meta = SITE_TOOLS[slugTyped];
  const segment = slug === "calc" ? rest?.[0] : undefined;
  const faqs = getToolFaqs(slugTyped, rest);
  const breadcrumbs = buildBreadcrumbs(slugTyped, rest);

  const appUrl = toolPublicAbsoluteUrl(slugTyped, rest ?? []);
  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: meta.name,
    description: meta.description,
    url: appUrl,
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "ProductivityApplication",
    operatingSystem: "Web",
    browserRequirements: "Требуется современный браузер с JavaScript",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: meta.keywords.slice(0, 5),
    inLanguage: "ru-RU",
  };

  const faqLd = faqPageJsonLd([...faqs]);
  const crumbPaths = breadcrumbs.map((c) => ({
    name: c.name,
    path: c.href,
  }));
  const breadcrumbLd = breadcrumbJsonLd(crumbPaths);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <SiteShell
        slug={slugTyped}
        meta={meta}
        breadcrumbs={breadcrumbs}
        faqs={faqs}
      >
        <ToolRegistry slug={slugTyped} segment={segment} />
      </SiteShell>
    </>
  );
}
