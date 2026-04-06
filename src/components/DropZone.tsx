"use client";

import { useCallback, useId, useState } from "react";
import clsx from "clsx";
import { CloudUpload } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

type DropZoneProps = {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  children?: React.ReactNode;
  className?: string;
  /** Доп. текст для `aria-describedby` (подсказка под зоной). */
  description?: string;
};

export function DropZone({
  onFiles,
  accept,
  multiple = true,
  children,
  className,
  description,
}: DropZoneProps) {
  const [drag, setDrag] = useState(false);
  const { t } = useLocale();
  const inputId = useId();
  const hintId = `${inputId}-hint`;

  const handle = useCallback(
    (list: FileList | null) => {
      if (!list?.length) return;
      onFiles(multiple ? Array.from(list) : [list[0]!]);
    },
    [multiple, onFiles],
  );

  return (
    <div
      className={clsx(
        "relative rounded-2xl border-2 border-dashed transition-all duration-200",
        drag
          ? "scale-[1.005] border-teal-500 bg-teal-50/90 shadow-md shadow-teal-500/10 dark:border-teal-400 dark:bg-teal-950/35"
          : "border-stone-200/90 bg-stone-50/60 dark:border-stone-600/70 dark:bg-stone-900/25",
        className,
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        handle(e.dataTransfer.files);
      }}
    >
      <label
        htmlFor={inputId}
        className="flex cursor-pointer flex-col items-center gap-4 px-6 py-14 text-center"
      >
        <input
          id={inputId}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          aria-describedby={children ? undefined : hintId}
          onChange={(e) => handle(e.target.files)}
        />
        <span
          className={clsx(
            "flex h-16 w-16 items-center justify-center rounded-2xl transition-colors",
            drag
              ? "bg-teal-600 text-white"
              : "bg-white text-teal-700 shadow-sm dark:bg-stone-800 dark:text-teal-300",
          )}
          aria-hidden
        >
          <CloudUpload className="h-8 w-8" />
        </span>
        {children ?? (
          <>
            <span className="text-base font-semibold text-stone-800 dark:text-stone-100">
              {t.dropzone.title}
            </span>
            <span
              id={hintId}
              className="max-w-md text-sm text-stone-500 dark:text-stone-400"
            >
              {description ?? t.dropzone.hint}
            </span>
          </>
        )}
      </label>
    </div>
  );
}
