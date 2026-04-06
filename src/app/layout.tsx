import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import { AppBackground } from "@/components/AppBackground";
import { SiteNav } from "@/components/SiteNav";
import { AppProviders } from "@/context/AppProviders";
import {
  metadataBaseUrl,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: metadataBaseUrl(),
  title: {
    default:
      "ToolKit — конвертеры PDF, фото, видео и утилиты онлайн бесплатно",
    template: "%s | ToolKit",
  },
  description:
    "Бесплатные онлайн-инструменты: конвертация HEIC/JPG/PNG/WebP, сжатие PDF и фото, Word/Excel в PDF, MP3 из видео, OCR, QR, объединение PDF, пароли и калькуляторы. Работает в браузере.",
  keywords: [
    "онлайн конвертер",
    "heic в jpg",
    "сжать pdf",
    "объединить pdf",
    "генератор qr",
    "ocr онлайн",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "ToolKit",
    title: "ToolKit — онлайн-конвертеры и утилиты",
    description:
      "Конвертеры изображений и документов, PDF, видео/аудио, OCR и калькуляторы в одном месте.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolKit — онлайн-инструменты",
    description:
      "Конвертеры и утилиты без регистрации: фото, PDF, документы, видео, OCR, QR.",
  },
  alternates: {
    canonical: "/",
    languages: {
      "ru-RU": "/",
      "ru-KZ": "/",
      "kk-KZ": "/",
      "en-US": "/",
      "en-GB": "/",
      "x-default": "/",
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfcfa" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1917" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const org = organizationJsonLd();
  const web = websiteJsonLd();

  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${jakarta.variable} ${syne.variable} h-full scroll-smooth antialiased`}
    >
      <body className="relative min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(web) }}
        />
        <AppProviders>
          <a href="#main-content" className="skip-link">
            К основному содержимому
          </a>
          <AppBackground />
          <SiteNav />
          <main
            id="main-content"
            className="relative flex flex-1 flex-col"
            tabIndex={-1}
          >
            {children}
          </main>
        </AppProviders>
      </body>
    </html>
  );
}
