"use client";

import { useCallback, useState } from "react";
import { saveAs } from "file-saver";
import { PDFDocument } from "pdf-lib";
import imageCompression from "browser-image-compression";
import { DropZone } from "@/components/DropZone";
import { ToolModeTabs } from "@/components/ToolModeTabs";

async function compressPdfFile(file: File, quality: number): Promise<Uint8Array> {
  const pdfjs = await import("pdfjs-dist");
  if (typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  }
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const out = await PDFDocument.create();

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas");
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    const blob = await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("blob"))), "image/jpeg", quality),
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const jpg = await out.embedJpg(bytes);
    const w = jpg.width;
    const h = jpg.height;
    const p = out.addPage([w, h]);
    p.drawImage(jpg, { x: 0, y: 0, width: w, height: h });
  }

  return out.save();
}

export function CompressTool() {
  const [tab, setTab] = useState<"image" | "pdf">("image");
  const [qImg, setQImg] = useState(0.85);
  const [qPdf, setQPdf] = useState(0.72);
  const [maxMb, setMaxMb] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const onImages = useCallback(
    async (files: File[]) => {
      setBusy(true);
      setMsg(null);
      try {
        for (const file of files) {
          const compressed = await imageCompression(file, {
            maxSizeMB: maxMb,
            maxWidthOrHeight: 2400,
            useWebWorker: true,
            initialQuality: qImg,
          });
          saveAs(
            compressed,
            file.name.replace(/(\.[^.]+)?$/, "") + "-compressed.jpg",
          );
        }
        setMsg("Изображения сжаты и скачаны (JPEG).");
      } catch (e) {
        console.error(e);
        setMsg(e instanceof Error ? e.message : "Ошибка сжатия изображений");
      } finally {
        setBusy(false);
      }
    },
    [maxMb, qImg],
  );

  const onPdf = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      setBusy(true);
      setMsg(null);
      try {
        const bytes = await compressPdfFile(file, qPdf);
        saveAs(
          new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
          file.name.replace(/\.pdf$/i, "") + "-compressed.pdf",
        );
        setMsg("PDF пересобран с JPEG-страницами (меньше размер).");
      } catch (e) {
        console.error(e);
        const m = e instanceof Error ? e.message : "";
        setMsg(
          m.includes("password") || m.includes("Password")
            ? "PDF защищён паролем — снимите защиту в другой программе и попробуйте снова."
            : m || "Ошибка сжатия PDF (повреждённый файл или нестандартный PDF).",
        );
      } finally {
        setBusy(false);
      }
    },
    [qPdf],
  );

  return (
    <div className="space-y-6">
      <ToolModeTabs
        ariaLabel="Режим сжатия"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "image", label: "Изображения" },
          { id: "pdf", label: "PDF" },
        ]}
      />

      {tab === "image" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-zinc-600 dark:text-zinc-400">Цель, МБ</span>
              <input
                type="number"
                min={0.2}
                max={10}
                step={0.1}
                value={maxMb}
                onChange={(e) => setMaxMb(Number(e.target.value))}
                className="w-24 rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-900"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-zinc-600 dark:text-zinc-400">Качество</span>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.02}
                value={qImg}
                onChange={(e) => setQImg(Number(e.target.value))}
              />
            </label>
          </div>
          <DropZone onFiles={onImages} accept="image/*" multiple />
        </div>
      ) : (
        <div className="space-y-4">
          <label className="flex max-w-xs flex-col gap-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Качество JPEG страниц
            </span>
            <input
              type="range"
              min={0.4}
              max={0.95}
              step={0.02}
              value={qPdf}
              onChange={(e) => setQPdf(Number(e.target.value))}
            />
          </label>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            PDF перерисовывается в растровые страницы — подходит для сканов и
            фото. Текстовые PDF могут стать крупнее; для них попробуйте другие
            инструменты.
          </p>
          <DropZone onFiles={onPdf} accept="application/pdf" multiple={false} />
        </div>
      )}

      {busy ? (
        <p className="text-sm text-teal-600 dark:text-teal-400">Обработка…</p>
      ) : null}
      {msg ? <p className="text-sm text-zinc-700 dark:text-zinc-300">{msg}</p> : null}
    </div>
  );
}
