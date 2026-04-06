"use client";

import { Megaphone } from "lucide-react";

type AdSlotProps = {
  slot?: string;
  className?: string;
};

/** Placeholder для Google AdSense — замените data-ad-slot после модерации. */
export function AdSlot({ slot = "placeholder", className = "" }: AdSlotProps) {
  return (
    <aside
      className={`relative overflow-hidden rounded-2xl border border-dashed border-teal-300/50 bg-gradient-to-br from-teal-50/90 to-white/80 p-5 text-center dark:border-teal-800/40 dark:from-teal-950/30 dark:to-zinc-900/60 ${className}`}
      data-ad-slot={slot}
      aria-label="Реклама"
    >
      <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-400">
          <Megaphone className="h-5 w-5" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
          Место под рекламу
        </p>
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Подключите Google AdSense: вставьте код в{" "}
          <code className="rounded bg-white/80 px-1 font-mono dark:bg-zinc-800">
            AdSlot
          </code>{" "}
          и укажите slot.
        </p>
      </div>
    </aside>
  );
}
