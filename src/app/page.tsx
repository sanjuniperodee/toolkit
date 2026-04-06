import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { HomeToolGrid } from "@/components/HomeToolGrid";
import { getRootDomainFromEnv } from "@/lib/site-config";
import { siteOrigin, toolCatalogItemListJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const base = siteOrigin().replace(/\/$/, "");
  const title =
    "Бесплатные онлайн-конвертеры и утилиты — HEIC, PDF, видео, OCR, калькуляторы";
  const description =
    "Конвертация фото и документов, PDF, видео в аудио, OCR, QR, пароли, калькуляторы для РК и СНГ. Без регистрации, обработка в браузере где возможно.";

  return {
    title: { absolute: title },
    description,
    keywords: [
      "онлайн конвертер",
      "heic в jpg",
      "сжать pdf",
      "объединить pdf",
      "калькулятор зарплаты казахстан",
      "ocr онлайн",
      "генератор qr",
    ],
    alternates: { canonical: `${base}/` },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: `${base}/`,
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

export default function HomePage() {
  const domain = getRootDomainFromEnv();
  const catalogLd = toolCatalogItemListJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogLd) }}
      />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 lg:gap-14 lg:py-14">
        <section className="relative overflow-hidden rounded-3xl border border-teal-200/60 bg-gradient-to-br from-white via-teal-50/80 to-emerald-50/90 p-8 shadow-xl shadow-teal-500/10 dark:border-teal-900/40 dark:from-zinc-900/90 dark:via-teal-950/40 dark:to-emerald-950/30 dark:shadow-black/20 sm:p-10 lg:p-12">
          <div className="relative z-10 max-w-2xl space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-teal-800 dark:border-teal-800/60 dark:bg-zinc-900/60 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Без регистрации · файлы не покидают ваш браузер там, где это так
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
              Онлайн-инструменты для{" "}
              <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-emerald-400">
                файлов и расчётов
              </span>
            </h1>
            <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              Выберите задачу ниже. На продакшене разделы открываются как{" "}
              <code className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-sm text-teal-800 dark:bg-zinc-800 dark:text-teal-300">
                images.{domain}
              </code>
              ; по IP или локально — путь{" "}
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
          <div className="mb-6">
            <h2
              id="tools-heading"
              className="font-display text-2xl font-bold text-zinc-900 dark:text-white"
            >
              Каталог
            </h2>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Поиск и фильтр по теме — одна страница на инструмент.
            </p>
          </div>

          <HomeToolGrid />
        </section>

        <AdSlot slot="hub-bottom" />

        <footer className="border-t border-zinc-200/90 pt-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
          ToolKit — конвертеры и калькуляторы в браузере.
        </footer>
      </div>
    </>
  );
}
