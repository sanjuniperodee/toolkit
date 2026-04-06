"use client";

import clsx from "clsx";

export type ToolModeTab<T extends string> = {
  id: T;
  label: string;
};

type ToolModeTabsProps<T extends string> = {
  value: T;
  onChange: (next: T) => void;
  tabs: readonly ToolModeTab<T>[];
  /** Подпись для скринридеров (роль tablist). */
  ariaLabel: string;
  className?: string;
};

/**
 * Единый стиль переключения режимов на страницах инструментов (сегменты / вкладки).
 */
export function ToolModeTabs<T extends string>({
  value,
  onChange,
  tabs,
  ariaLabel,
  className,
}: ToolModeTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={clsx(
        "flex flex-wrap gap-2 rounded-2xl border border-stone-200/90 bg-stone-50/80 p-1.5 dark:border-stone-600/80 dark:bg-stone-900/50",
        className,
      )}
    >
      {tabs.map((t) => {
        const selected = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={clsx(
              "rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
              selected
                ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/25"
                : "text-stone-700 hover:bg-white/90 dark:text-stone-200 dark:hover:bg-stone-800/90",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
