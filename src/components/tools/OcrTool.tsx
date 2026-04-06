"use client";

import { useCallback, useState } from "react";
import { createWorker } from "tesseract.js";
import { Copy, Check } from "lucide-react";
import { DropZone } from "@/components/DropZone";

export function OcrTool() {
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const run = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setMsg(null);
    setText("");
    setCopied(false);
    try {
      const worker = await createWorker("rus+eng");
      const {
        data: { text: out },
      } = await worker.recognize(file);
      await worker.terminate();
      setText(out.trim() || "(пусто)");
      setMsg("Распознавание завершено. Скопируйте текст или выделите в поле ниже.");
    } catch (e) {
      console.error(e);
      setMsg(e instanceof Error ? e.message : "Ошибка OCR");
    } finally {
      setBusy(false);
    }
  }, []);

  const copyText = useCallback(async () => {
    if (!text || text === "(пусто)") return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setMsg("Текст скопирован в буфер обмена.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg("Не удалось скопировать — выделите текст вручную (Ctrl+C / ⌘C).");
    }
  }, [text]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Первый запуск загружает движок Tesseract. Поддерживаются изображения;
        для многостраничного PDF используйте скриншоты страниц или разделите
        PDF сторонним инструментом.
      </p>
      <DropZone onFiles={run} accept="image/*" multiple={false} />
      {busy ? (
        <p className="text-sm text-teal-600 dark:text-teal-400">
          Распознавание… (может занять время)
        </p>
      ) : null}
      {msg ? <p className="text-sm text-zinc-700 dark:text-zinc-300">{msg}</p> : null}
      {text ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Результат
            </span>
            <button
              type="button"
              onClick={() => void copyText()}
              className="btn-secondary inline-flex items-center gap-2 py-1.5 text-xs"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-teal-600" aria-hidden />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden />
              )}
              {copied ? "Скопировано" : "Копировать всё"}
            </button>
          </div>
          <textarea
            readOnly
            className="field-input min-h-48 w-full resize-y font-mono text-sm"
            value={text}
            aria-label="Распознанный текст"
          />
        </div>
      ) : null}
    </div>
  );
}
