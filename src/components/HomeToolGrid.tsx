"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import {
  getRootDomainFromEnv,
  SITE_TOOLS,
  TOOL_CATEGORY_GROUPS,
  TOOL_SUBDOMAINS,
  type ToolSlug,
} from "@/lib/site-config";
import { toolHref } from "@/lib/paths";
import { TOOL_ICONS } from "@/lib/tool-icons";

function slugInCategory(slug: ToolSlug, categoryId: string | "all"): boolean {
  if (categoryId === "all") return true;
  const g = TOOL_CATEGORY_GROUPS.find((c) => c.id === categoryId);
  return g ? (g.slugs as readonly string[]).includes(slug) : true;
}

function matchesQuery(slug: ToolSlug, q: string): boolean {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  const meta = SITE_TOOLS[slug];
  const hay = [
    slug,
    meta.name,
    meta.description,
    ...meta.keywords,
  ]
    .join(" ")
    .toLowerCase();
  const words = t.split(/\s+/).filter(Boolean);
  return words.every((w) => hay.includes(w));
}

export function HomeToolGrid() {
  const domain = getRootDomainFromEnv();
  const [categoryId, setCategoryId] = useState<string>("all");
  const [query, setQuery] = useState("");

  const visibleSlugs = useMemo(() => {
    const inCat = TOOL_SUBDOMAINS.filter((s) => slugInCategory(s, categoryId));
    return inCat.filter((s) => matchesQuery(s, query));
  }, [categoryId, query]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск: название, задача или слово из описания…"
          autoComplete="off"
          aria-label="Поиск по инструментам"
          className="field-input w-full pl-10 pr-3"
        />
      </div>

      <div
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
        role="group"
        aria-label="Фильтр по категории"
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Категория и поиск работают вместе.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryId("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] ${
              categoryId === "all"
                ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/20"
                : "border border-zinc-200 bg-white/90 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800"
            }`}
          >
            Все
          </button>
          {TOOL_CATEGORY_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setCategoryId(g.id)}
              title={g.description}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] ${
                categoryId === g.id
                  ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/20"
                  : "border border-zinc-200 bg-white/90 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {visibleSlugs.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
          {query.trim()
            ? "Ничего не найдено — попробуйте другой запрос или сбросьте фильтр категории."
            : "В этой категории пока ничего нет — выберите другую или «Все»."}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {visibleSlugs.map((slug) => {
            const meta = SITE_TOOLS[slug];
            const Icon = TOOL_ICONS[slug];
            return (
              <li key={slug}>
                <Link
                  href={toolHref(slug)}
                  className="group card-elevated flex h-full flex-col gap-4 rounded-2xl border border-zinc-200/80 p-6 transition hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-lg hover:shadow-teal-500/10 dark:border-zinc-700/80 dark:hover:border-teal-700/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/25 transition group-hover:scale-105">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                      {slug}.{domain}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-zinc-900 dark:text-white">
                      {meta.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {meta.description}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
