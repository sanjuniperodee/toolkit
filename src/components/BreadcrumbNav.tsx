import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { name: string; href: string };

type BreadcrumbNavProps = {
  items: Crumb[];
};

export function BreadcrumbNav({ items }: BreadcrumbNavProps) {
  return (
    <nav aria-label="Хлебные крошки" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
        {items.map((item, i) => (
          <li key={item.href + item.name} className="flex items-center gap-1">
            {i > 0 ? (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden />
            ) : null}
            {i === items.length - 1 ? (
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {item.name}
              </span>
            ) : (
              <Link
                href={item.href}
                className="rounded-md text-teal-700 underline-offset-2 transition hover:text-teal-600 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
              >
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
