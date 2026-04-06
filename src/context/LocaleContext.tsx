"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppLocale, AppRegion, MessageTree } from "@/messages";
import { messages } from "@/messages";

const STORAGE_LOCALE = "toolkit-locale";
const STORAGE_REGION = "toolkit-region";
const STORAGE_CURRENCY = "toolkit-currency";
const STORAGE_THEME = "toolkit-theme";

export type ThemeMode = "light" | "dark";

type LocaleContextValue = {
  locale: AppLocale;
  region: AppRegion;
  currency: string;
  theme: ThemeMode;
  /** true после чтения localStorage (клиент) */
  ready: boolean;
  setLocale: (l: AppLocale) => void;
  setRegion: (r: AppRegion) => void;
  setCurrency: (c: string) => void;
  setTheme: (t: ThemeMode) => void;
  t: MessageTree;
  numberLocale: string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const REGION_DEFAULT_CURRENCY: Record<AppRegion, string> = {
  cis: "RUB",
  kz: "KZT",
  eu: "EUR",
  us: "USD",
};

export const SUPPORTED_CURRENCIES = [
  { code: "KZT", label: "₸ KZT (Қазақстан)" },
  { code: "RUB", label: "₽ RUB (СНГ)" },
  { code: "USD", label: "$ USD (USA)" },
  { code: "EUR", label: "€ EUR (Европа)" },
  { code: "GBP", label: "£ GBP (UK)" },
] as const;

function detectRegion(): AppRegion {
  if (typeof window === "undefined") return "cis";
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  if (/Almaty|Astana|Aqtobe|Qyzylorda/i.test(tz)) return "kz";
  if (/Europe\//.test(tz)) return "eu";
  if (/America\//.test(tz)) return "us";
  const lang = navigator.language || "";
  if (lang.startsWith("kk")) return "kz";
  if (lang.startsWith("en")) return "us";
  return "cis";
}

function numberLocaleFor(locale: AppLocale, region: AppRegion): string {
  if (locale === "kk") return "kk-KZ";
  if (locale === "en") return region === "us" ? "en-US" : "en-GB";
  if (region === "kz") return "ru-KZ";
  return "ru-RU";
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("ru");
  const [region, setRegionState] = useState<AppRegion>("cis");
  const [currency, setCurrencyState] = useState<string>("RUB");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const l = localStorage.getItem(STORAGE_LOCALE) as AppLocale | null;
        const r = localStorage.getItem(STORAGE_REGION) as AppRegion | null;
        const c = localStorage.getItem(STORAGE_CURRENCY);
        const th = localStorage.getItem(STORAGE_THEME) as ThemeMode | null;
        const reg =
          r && ["cis", "kz", "eu", "us"].includes(r) ? r : detectRegion();
        setRegionState(reg);
        if (l && (l === "ru" || l === "en" || l === "kk")) setLocaleState(l);
        if (c && /^[A-Z]{3}$/.test(c)) setCurrencyState(c);
        else setCurrencyState(REGION_DEFAULT_CURRENCY[reg]);
        if (th === "dark" || th === "light") setThemeState(th);
      } catch {
        /* ignore */
      }
      setReady(true);
    });
  }, []);

  const setLocale = useCallback((l: AppLocale) => {
    setLocaleState(l);
    localStorage.setItem(STORAGE_LOCALE, l);
    if (typeof document !== "undefined") {
      document.documentElement.lang =
        l === "kk" ? "kk" : l === "en" ? "en" : "ru";
    }
  }, []);

  const setRegion = useCallback((r: AppRegion) => {
    setRegionState(r);
    localStorage.setItem(STORAGE_REGION, r);
    const def = REGION_DEFAULT_CURRENCY[r];
    setCurrencyState(def);
    localStorage.setItem(STORAGE_CURRENCY, def);
  }, []);

  const setCurrency = useCallback((c: string) => {
    setCurrencyState(c);
    localStorage.setItem(STORAGE_CURRENCY, c);
  }, []);

  const setTheme = useCallback((t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem(STORAGE_THEME, t);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", t === "dark");
      document.documentElement.style.colorScheme = t === "dark" ? "dark" : "light";
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang =
      locale === "kk" ? "kk" : locale === "en" ? "en" : "ru";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme =
      theme === "dark" ? "dark" : "light";
  }, [locale, theme, ready]);

  const t = messages[locale];
  const numberLocale = numberLocaleFor(locale, region);

  const value = useMemo(
    () => ({
      locale,
      region,
      currency,
      theme,
      ready,
      setLocale,
      setRegion,
      setCurrency,
      setTheme,
      t,
      numberLocale,
    }),
    [
      locale,
      region,
      currency,
      theme,
      ready,
      setLocale,
      setRegion,
      setCurrency,
      setTheme,
      t,
      numberLocale,
    ],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}

export function formatMoneyAmount(
  amount: number,
  currencyCode: string,
  numberLocale: string,
  fractionDigits = 0,
): string {
  try {
    return new Intl.NumberFormat(numberLocale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: fractionDigits > 0 ? 0 : 0,
    }).format(amount);
  } catch {
    return `${amount.toFixed(fractionDigits)} ${currencyCode}`;
  }
}
