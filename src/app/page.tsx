import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { HomeToolGrid } from "@/components/HomeToolGrid";
import { getRootDomainFromEnv } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Бесплатные онлайн-конвертеры и утилиты — HEIC, PDF, видео, OCR",
  description:
    "Один каталог инструментов: изображения, сжатие PDF и фото, документы Word/Excel в PDF, видео в MP3, аудио, распознавание текста, QR-коды, работа с PDF, пароли и калькуляторы. Без регистрации, обработка в браузере где возможно.",
  openGraph: {
    title: "ToolKit — онлайн-конвертеры и утилиты",
    description:
      "HEIC→JPG, сжатие PDF, объединение PDF, OCR, QR, кредитный калькулятор и другое.",
  },
};

export default function HomePage() {
  const domain = getRootDomainFromEnv();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-4 py-12 sm:px-6 lg:gap-16 lg:py-16">
      <section className="relative overflow-hidden rounded-3xl border border-teal-200/60 bg-gradient-to-br from-white via-teal-50/80 to-emerald-50/90 p-8 shadow-xl shadow-teal-500/10 dark:border-teal-900/40 dark:from-zinc-900/90 dark:via-teal-950/40 dark:to-emerald-950/30 dark:shadow-black/20 sm:p-10 lg:p-12">
        <div className="relative z-10 max-w-2xl space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-teal-800 dark:border-teal-800/60 dark:bg-zinc-900/60 dark:text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            Конфиденциально · без очередей
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
            Инструменты, которые{" "}
            <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-emerald-400">
              реально экономят время
            </span>
          </h1>
          <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Конвертация фото и документов, работа с PDF, звук из видео, OCR и
            калькуляторы — в едином интерфейсе. В продакшене каждый раздел
            открывается на своём поддомене (
            <code className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-sm text-teal-800 dark:bg-zinc-800 dark:text-teal-300">
              images.{domain}
            </code>
            …); локально используйте пути{" "}
            <code className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-sm dark:bg-zinc-800">
              /sites/…
            </code>
            .
          </p>
        </div>
        <div
          className="pointer-events-none absolute -right-16 top-8 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/10"
          aria-hidden
        />
      </section>

      <AdSlot slot="hub-top" />

      <section
        id="tools-catalog"
        className="scroll-mt-24"
        aria-labelledby="tools-heading"
      >
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="tools-heading"
              className="font-display text-2xl font-bold text-zinc-900 dark:text-white"
            >
              Все инструменты
            </h2>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Выберите задачу — откроется отдельная страница с фокусом на одном
              действии.
            </p>
          </div>
        </div>

        <HomeToolGrid />
      </section>

      <section
        className="rounded-2xl border border-zinc-200/90 bg-white/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/50 sm:p-8"
        aria-labelledby="seo-heading"
      >
        <h2
          id="seo-heading"
          className="font-display text-xl font-bold text-zinc-900 dark:text-white"
        >
          Почему это удобно для SEO и пользователей
        </h2>
        <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <li>
            Отдельные страницы под запросы: «heic в jpg», «сжать pdf онлайн»,
            «объединить pdf» — с блоками FAQ и структурированными данными.
          </li>
          <li>
            Быстрый сценарий: перетащил файл → получил результат, без
            регистрации.
          </li>
          <li>
            В продакшене укажите{" "}
            <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
              NEXT_PUBLIC_SITE_ORIGIN
            </code>{" "}
            и{" "}
            <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
              NEXT_PUBLIC_ROOT_DOMAIN
            </code>{" "}
            для канонических URL и карты сайта.
          </li>
        </ul>
      </section>

      <AdSlot slot="hub-bottom" />

      <footer className="border-t border-zinc-200/90 pt-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
        ToolKit · утилиты для ежедневных задач с упором на приватность и скорость.
      </footer>
    </div>
  );
}
