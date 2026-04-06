"use client";

import { useCallback, useState } from "react";
import mammoth from "mammoth";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { DropZone } from "@/components/DropZone";

export function DocsTool() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const run = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const name = file.name.toLowerCase();
      const buf = await file.arrayBuffer();

      if (name.endsWith(".docx")) {
        const { value: text } = await mammoth.extractRawText({ arrayBuffer: buf });
        const doc = new jsPDF();
        const lines = doc.splitTextToSize(text || " ", 180);
        doc.text(lines, 14, 20);
        doc.save(file.name.replace(/\.docx$/i, "") + ".pdf");
      } else if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
        const wb = XLSX.read(buf, { type: "array" });
        const first = wb.SheetNames[0];
        if (!first) throw new Error("Пустая книга");
        const sheet = wb.Sheets[first];
        const rows = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
          defval: "",
        }) as (string | number)[][];
        const doc = new jsPDF({ orientation: "landscape" });
        if (!rows.length) {
          doc.text("Пустой лист", 14, 20);
        } else {
          const head = rows[0]?.map(String) ?? [];
          const body = rows.slice(1).map((r) => r.map(String));
          autoTable(doc, {
            head: [head],
            body,
            styles: { fontSize: 8 },
            margin: { top: 16 },
          });
        }
        doc.save(file.name.replace(/\.xlsx?$/i, "") + ".pdf");
      } else {
        throw new Error("Поддерживаются .docx, .xlsx, .xls");
      }
      setMsg("PDF сформирован и скачан.");
    } catch (e) {
      console.error(e);
      setMsg(e instanceof Error ? e.message : "Ошибка конвертации");
    } finally {
      setBusy(false);
    }
  }, []);

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        DOCX: извлекается текст (без сложной вёрстки). Таблицы Excel
        переносятся на первый лист как таблица в PDF.
      </p>
      <DropZone
        onFiles={run}
        accept=".docx,.xlsx,.xls,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        multiple={false}
      />
      {busy ? (
        <p className="text-sm text-teal-600 dark:text-teal-400">Обработка…</p>
      ) : null}
      {msg ? <p className="text-sm text-zinc-700 dark:text-zinc-300">{msg}</p> : null}
    </div>
  );
}
