"use client";

import { useCallback, useState } from "react";
import { saveAs } from "file-saver";
import { DropZone } from "@/components/DropZone";

type OutFormat = "image/jpeg" | "image/png" | "image/webp";

const LABELS: Record<OutFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

const MAX_EDGE = 8192;

function extFor(mime: OutFormat) {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  return "webp";
}

function drawScaled(
  bmp: ImageBitmap,
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
) {
  let w = bmp.width;
  let h = bmp.height;
  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  w = Math.round(w * scale);
  h = Math.round(h * scale);
  canvas.width = w;
  canvas.height = h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height, 0, 0, w, h);
}

export function ImageTool() {
  const [format, setFormat] = useState<OutFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const run = useCallback(
    async (files: File[]) => {
      setBusy(true);
      setMsg(null);
      try {
        const heic2any = (await import("heic2any")).default;
        for (const file of files) {
          const lower = file.name.toLowerCase();
          let blob: Blob = file;

          if (lower.endsWith(".heic") || lower.endsWith(".heif")) {
            const toType: OutFormat =
              format === "image/jpeg"
                ? "image/jpeg"
                : format === "image/png"
                  ? "image/png"
                  : "image/webp";
            const out = await heic2any({
              blob: file,
              toType,
              ...(toType === "image/jpeg" ? { quality } : {}),
            });
            blob = Array.isArray(out) ? out[0]! : out;
          } else {
            const bmp = await createImageBitmap(file);
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas unsupported");
            drawScaled(bmp, ctx, canvas);
            blob = await new Promise<Blob>((res, rej) =>
              canvas.toBlob(
                (b) => (b ? res(b) : rej(new Error("toBlob"))),
                format,
                quality,
              ),
            );
            bmp.close();
          }

          const base = file.name.replace(/\.[^.]+$/, "");
          saveAs(blob, `${base || "image"}.${extFor(format)}`);
        }
        setMsg("Готово — файл(ы) скачаны.");
      } catch (e) {
        console.error(e);
        setMsg(
          e instanceof Error
            ? e.message
            : "Ошибка конвертации. Попробуйте другой файл или формат.",
        );
      } finally {
        setBusy(false);
      }
    },
    [format, quality],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1">
          <span className="field-label">Формат выхода</span>
          <select
            className="field-input max-w-[200px]"
            value={format}
            disabled={busy}
            onChange={(e) => setFormat(e.target.value as OutFormat)}
          >
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-stone-600 dark:text-stone-400">
            Качество ({LABELS[format]})
          </span>
          <input
            type="range"
            min={0.5}
            max={1}
            step={0.02}
            value={quality}
            disabled={busy}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-40"
          />
        </label>
      </div>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        HEIC/HEIF: конвертация через heic2any. Остальные форматы — через Canvas;
        очень большие снимки масштабируются до {MAX_EDGE}px по длинной стороне,
        чтобы не перегружать память.
      </p>
      <div aria-busy={busy}>
        <DropZone
          onFiles={run}
          accept="image/*,.heic,.heif"
          multiple
        />
      </div>
      {busy ? (
        <p className="text-sm text-teal-700 dark:text-teal-400">Обработка…</p>
      ) : null}
      {msg ? (
        <p className="text-sm text-stone-700 dark:text-stone-300">{msg}</p>
      ) : null}
    </div>
  );
}
