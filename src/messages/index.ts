import { en } from "./en";
import { kk } from "./kk";
import { ru } from "./ru";

export type AppLocale = "ru" | "en" | "kk";
export type AppRegion = "cis" | "kz" | "eu" | "us";

export const messages = { ru, en, kk } as const;

export type MessageTree = (typeof messages)[AppLocale];
