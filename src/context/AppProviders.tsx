"use client";

import { LocaleProvider } from "@/context/LocaleContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <LocaleProvider>{children}</LocaleProvider>;
}
