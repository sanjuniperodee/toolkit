import { AdSlot } from "@/components/AdSlot";
import {
  BreadcrumbNav,
  type Crumb,
} from "@/components/BreadcrumbNav";
import type { SiteToolMeta, ToolSlug } from "@/lib/site-config";
import { SITE_TOOLS, TOOL_SUBDOMAINS } from "@/lib/site-config";
import {
  getRootDomainFromEnv,
  toolCanonicalUrl,
} from "@/lib/site-config";
import { toolHref } from "@/lib/paths";
import { TOOL_ICONS } from "@/lib/tool-icons";

type SiteShellProps = {
  slug: ToolSlug;
  meta: SiteToolMeta;
  children: React.ReactNode;
  restPath?: string[];
  breadcrumbs: Crumb[];
  faqs: readonly { question: string; answer: string }[];
};

export function SiteShell({
  slug,
  meta,
  children,
  restPath,
  breadcrumbs,
  faqs,
}: SiteShellProps) {
  const domain = getRootDomainFromEnv();
  const canonical = toolCanonicalUrl(slug, restPath ?? []);
  const Icon = TOOL_ICONS[slug];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
      <BreadcrumbNav items={breadcrumbs} />

      <nav
        aria-label="Быстрые переходы по странице"
        className="-mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm"
      >
        <a
          href="#site-tool-panel"
          className="text-teal-700 underline-offset-2 transition hover:text-teal-600 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
        >
          К инструменту
        </a>
        <a
          href="#faq-heading"
          className="text-teal-700 underline-offset-2 transition hover:text-teal-600 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
        >
          Частые вопросы
        </a>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/30">
            <Icon className="h-7 w-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              {meta.name}
            </p>
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              {meta.title}
            </h1>
            <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {meta.description}
            </p>
          </div>
        </div>

        <div className="card-elevated rounded-2xl border border-zinc-200/80 p-4 text-sm leading-relaxed text-zinc-700 dark:border-zinc-700/80 dark:text-zinc-300 sm:p-5">
          <p className="font-medium text-teal-800 dark:text-teal-200/90">
            Как пользоваться
          </p>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">{meta.seoLead}</p>
        </div>
      </header>

      <AdSlot slot={`${slug}-top`} />

      <section
        id="site-tool-panel"
        tabIndex={-1}
        className="card-elevated scroll-mt-24 rounded-2xl p-4 outline-none sm:p-6"
      >
        {children}
      </section>

      <section aria-labelledby="faq-heading" className="scroll-mt-8">
        <h2
          id="faq-heading"
          className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50"
        >
          Частые вопросы
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Коротко по типичным вопросам — можно развернуть нужный пункт.
        </p>
        <div className="mt-4 space-y-2">
          {faqs.map((faq) => (
            <details key={faq.question} className="faq-item group">
              <summary>{faq.question}</summary>
              <div className="faq-answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </section>

      <AdSlot slot={`${slug}-bottom`} />

      <footer className="border-t border-zinc-200/90 pt-8 text-sm text-zinc-500 dark:border-zinc-800">
        <p className="mb-2 font-semibold text-zinc-700 dark:text-zinc-300">
          Другие инструменты
        </p>
        <p className="mb-4 max-w-prose text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Перейдите на другой подраздел — обработка по-прежнему в браузере, без
          регистрации.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {TOOL_SUBDOMAINS.filter((s) => s !== slug).map((s) => {
            const SIcon = TOOL_ICONS[s];
            const other = SITE_TOOLS[s];
            return (
              <li key={s}>
                <a
                  href={toolHref(s)}
                  className="flex gap-3 rounded-2xl border border-zinc-200/80 bg-white/60 px-3 py-3 transition hover:border-teal-300/80 hover:bg-teal-50/50 dark:border-zinc-700/80 dark:bg-zinc-900/30 dark:hover:border-teal-700/50 dark:hover:bg-teal-950/30"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/90 to-emerald-600 text-white shadow-sm shadow-teal-500/20">
                    <SIcon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-zinc-900 dark:text-zinc-100">
                      {other.name}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                      {other.description}
                    </span>
                    <span className="mt-1 block font-mono text-[11px] text-teal-700/90 dark:text-teal-400/90">
                      {s}.{domain}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <details className="mt-6 rounded-xl border border-zinc-200/80 bg-zinc-50/50 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-700/80 dark:bg-zinc-900/40 dark:text-zinc-400">
          <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-300">
            Канонический URL (SEO / продакшен)
          </summary>
          <p className="mt-2 break-all font-mono text-[11px] text-teal-800 dark:text-teal-300">
            {canonical}
          </p>
        </details>
      </footer>
    </div>
  );
}
