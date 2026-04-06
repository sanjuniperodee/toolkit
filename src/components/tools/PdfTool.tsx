"use client";

import { useCallback, useEffect, useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { DropZone } from "@/components/DropZone";
import { ToolModeTabs } from "@/components/ToolModeTabs";

type Tab = "merge" | "split" | "rotate";

type SplitMode = "each" | "ranges";

/** Диапазоны вида 1-3,5,10-12 → группы индексов страниц (0-based). */
function parseRangeGroups(
  text: string,
  pageCount: number,
): { indices: number[]; label: string }[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const parts = normalized.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
  const groups: { indices: number[]; label: string }[] = [];

  for (const p of parts) {
    if (p.includes("-")) {
      const [a, b] = p.split("-").map((x) => parseInt(x.trim(), 10));
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      const from = Math.min(a, b);
      const to = Math.max(a, b);
      const indices: number[] = [];
      for (let n = from; n <= to; n++) {
        if (n >= 1 && n <= pageCount) indices.push(n - 1);
      }
      if (indices.length) groups.push({ indices, label: `${from}-${to}` });
    } else {
      const n = parseInt(p, 10);
      if (Number.isFinite(n) && n >= 1 && n <= pageCount) {
        groups.push({ indices: [n - 1], label: String(n) });
      }
    }
  }
  return groups;
}

export function PdfTool() {
  const [tab, setTab] = useState<Tab>("merge");
  const [angle, setAngle] = useState(90);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitPageCount, setSplitPageCount] = useState(0);
  const [splitBaseName, setSplitBaseName] = useState("document");
  const [splitMode, setSplitMode] = useState<SplitMode>("each");
  const [rangesText, setRangesText] = useState("");

  useEffect(() => {
    if (tab !== "split") {
      setSplitFile(null);
      setSplitPageCount(0);
      setMsg(null);
    }
  }, [tab]);

  const loadSplitPdf = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const count = src.getPageCount();
      setSplitFile(file);
      setSplitPageCount(count);
      setSplitBaseName(file.name.replace(/\.pdf$/i, "") || "document");
      setRangesText(`1-${count}`);
      setMsg(
        `Загружено ${count} стр. Выберите режим и нажмите «Скачать ZIP».`,
      );
    } catch (e) {
      console.error(e);
      setMsg(e instanceof Error ? e.message : "Ошибка чтения PDF");
    } finally {
      setBusy(false);
    }
  }, []);

  const buildSplitZip = useCallback(async () => {
    if (!splitFile || splitPageCount === 0) return;
    setBusy(true);
    setMsg(null);
    try {
      const buf = await splitFile.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const zip = new JSZip();
      const base = splitBaseName.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").slice(0, 80);

      if (splitMode === "each") {
        for (let i = 0; i < splitPageCount; i++) {
          const out = await PDFDocument.create();
          const [page] = await out.copyPages(src, [i]);
          out.addPage(page);
          const bytes = await out.save();
          zip.file(
            `${base}-p${String(i + 1).padStart(3, "0")}.pdf`,
            new Uint8Array(bytes),
          );
        }
      } else {
        const groups = parseRangeGroups(rangesText, splitPageCount);
        if (groups.length === 0) {
          setMsg(
            "Укажите диапазоны, например: 1-3, 5, 10-12 (страницы с 1 по количество в файле).",
          );
          setBusy(false);
          return;
        }
        for (let g = 0; g < groups.length; g++) {
          const { indices } = groups[g];
          const out = await PDFDocument.create();
          for (const idx of indices) {
            const [page] = await out.copyPages(src, [idx]);
            out.addPage(page);
          }
          const bytes = await out.save();
          zip.file(
            `${base}-part${String(g + 1).padStart(2, "0")}.pdf`,
            new Uint8Array(bytes),
          );
        }
      }

      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      saveAs(blob, `${base}-split.zip`);
      const rangeCount = parseRangeGroups(rangesText, splitPageCount).length;
      setMsg(
        splitMode === "each"
          ? `Архив: ${splitPageCount} файлов по одной странице.`
          : `Архив: ${rangeCount} частей (PDF в ZIP).`,
      );
    } catch (e) {
      console.error(e);
      setMsg(e instanceof Error ? e.message : "Ошибка сборки ZIP");
    } finally {
      setBusy(false);
    }
  }, [
    splitFile,
    splitPageCount,
    splitBaseName,
    splitMode,
    rangesText,
  ]);

  const merge = useCallback(async (files: File[]) => {
    setBusy(true);
    setMsg(null);
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const pdf = await PDFDocument.load(await file.arrayBuffer());
        const copied = await merged.copyPages(pdf, pdf.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const bytes = await merged.save();
      saveAs(
        new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
        "merged.pdf",
      );
      setMsg("Файлы объединены в merged.pdf");
    } catch (e) {
      console.error(e);
      setMsg(e instanceof Error ? e.message : "Ошибка объединения");
    } finally {
      setBusy(false);
    }
  }, []);

  const rotate = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      setBusy(true);
      setMsg(null);
      try {
        const pdf = await PDFDocument.load(await file.arrayBuffer());
        const pages = pdf.getPages();
        pages.forEach((p) => {
          const cur = p.getRotation().angle;
          p.setRotation(degrees((cur + angle + 360) % 360));
        });
        const bytes = await pdf.save();
        saveAs(
          new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
          file.name.replace(/\.pdf$/i, "") + "-rotated.pdf",
        );
        setMsg("PDF сохранён с поворотом страниц.");
      } catch (e) {
        console.error(e);
        setMsg(e instanceof Error ? e.message : "Ошибка поворота");
      } finally {
        setBusy(false);
      }
    },
    [angle],
  );

  return (
    <div className="space-y-6">
      <ToolModeTabs
        ariaLabel="Действие с PDF"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "merge", label: "Объединить" },
          { id: "split", label: "Разделить" },
          { id: "rotate", label: "Повернуть" },
        ]}
      />

      {tab === "merge" ? (
        <DropZone
          onFiles={merge}
          accept="application/pdf"
          multiple
        />
      ) : null}

      {tab === "split" ? (
        <div className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Загрузите PDF, выберите режим и скачайте один ZIP: либо каждая страница
            отдельным файлом, либо свои группы страниц (диапазоны через запятую).
          </p>
          {!splitFile ? (
            <DropZone
              onFiles={loadSplitPdf}
              accept="application/pdf"
              multiple={false}
            />
          ) : (
            <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700 dark:bg-zinc-900/40">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                Файл: {splitFile.name} · {splitPageCount} стр.
              </p>

              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Режим
                </legend>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="split-mode"
                    checked={splitMode === "each"}
                    onChange={() => setSplitMode("each")}
                    className="accent-teal-600"
                  />
                  Каждая страница — отдельный PDF (в ZIP)
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="split-mode"
                    checked={splitMode === "ranges"}
                    onChange={() => setSplitMode("ranges")}
                    className="accent-teal-600"
                  />
                  Свои части по диапазонам (каждая группа — один PDF в ZIP)
                </label>
              </fieldset>

              {splitMode === "ranges" ? (
                <label className="flex flex-col gap-1">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    Страницы (нумерация с 1). Примеры:{" "}
                    <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-800">
                      1-3, 5, 10-12
                    </code>
                  </span>
                  <textarea
                    value={rangesText}
                    onChange={(e) => setRangesText(e.target.value)}
                    rows={3}
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-900"
                    placeholder="1-3, 5, 8-10"
                  />
                </label>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={buildSplitZip}
                  disabled={busy}
                  className="rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-teal-500/25 disabled:opacity-50"
                >
                  Скачать ZIP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSplitFile(null);
                    setSplitPageCount(0);
                    setMsg(null);
                  }}
                  className="rounded-full border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-600"
                >
                  Другой файл
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {tab === "rotate" ? (
        <div className="space-y-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Угол поворота каждой страницы
            </span>
            <select
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="max-w-xs rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            >
              <option value={90}>90°</option>
              <option value={180}>180°</option>
              <option value={270}>270°</option>
            </select>
          </label>
          <DropZone
            onFiles={rotate}
            accept="application/pdf"
            multiple={false}
          />
        </div>
      ) : null}

      {busy ? (
        <p className="text-sm text-teal-600 dark:text-teal-400">Обработка…</p>
      ) : null}
      {msg ? <p className="text-sm text-zinc-700 dark:text-zinc-300">{msg}</p> : null}
    </div>
  );
}
