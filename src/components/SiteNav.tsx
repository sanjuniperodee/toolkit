"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, LayoutGrid, Moon, Sparkles, Sun } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import type { AppLocale, AppRegion } from "@/messages";

const REGIONS: { id: AppRegion; label: string }[] = [
  { id: "cis", label: "СНГ / RUB" },
  { id: "kz", label: "Қазақстан / KZT" },
  { id: "eu", label: "Europe / EUR" },
  { id: "us", label: "USA / USD" },
];

const LANGS: { id: AppLocale; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "en", label: "EN" },
  { id: "kk", label: "KK" },
];

export function SiteNav() {
  const pathname = usePathname();
  const { t, locale, setLocale, region, setRegion, theme, setTheme } =
    useLocale();
  const catalogHref =
    pathname === "/" ? "#tools-catalog" : "/#tools-catalog";

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/70 bg-[var(--nav-bg)] backdrop-blur-md dark:border-stone-700/70">
      <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="group flex items-center gap-2 font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/25 transition group-hover:shadow-lg">
              <Sparkles className="h-5 w-5" aria-hidden />
            </span>
            <span className="hidden sm:inline">ToolKit</span>
          </Link>
          <Link
            href={catalogHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/80 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-teal-300 hover:bg-teal-50/80 hover:text-teal-900 dark:border-stone-600 dark:bg-stone-900/70 dark:text-stone-200 dark:hover:border-teal-700 dark:hover:bg-teal-950/50 dark:hover:text-teal-100"
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
            Каталог
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/90 px-2 py-1 text-xs dark:border-stone-600 dark:bg-stone-900/80">
            <Globe className="h-3.5 w-3.5 text-stone-500" aria-hidden />
            <label className="sr-only" htmlFor="nav-region">
              {t.nav.regionLabel}
            </label>
            <select
              id="nav-region"
              value={region}
              onChange={(e) => setRegion(e.target.value as AppRegion)}
              className="max-w-[130px] cursor-pointer bg-transparent text-stone-700 outline-none dark:text-stone-200"
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-stone-200/90 bg-white/90 px-2 py-1 text-xs dark:border-stone-600 dark:bg-stone-900/80">
            <label className="sr-only" htmlFor="nav-lang">
              {t.nav.langLabel}
            </label>
            <select
              id="nav-lang"
              value={locale}
              onChange={(e) => setLocale(e.target.value as AppLocale)}
              className="cursor-pointer bg-transparent text-stone-700 outline-none dark:text-stone-200"
            >
              {LANGS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
            aria-label={theme === "dark" ? "Light theme" : "Dark theme"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <p className="w-full text-right text-[11px] leading-snug text-stone-500 dark:text-stone-400 sm:w-auto sm:flex-1 sm:max-w-[220px]">
          {t.nav.tagline}
        </p>
      </div>
    </header>
  );
}
