"use client";

import { useCallback, useState } from "react";
import { fetchFile } from "@ffmpeg/util";
import { saveAs } from "file-saver";
import {
  getFFmpeg,
  resetFFmpeg,
  safeVirtualInputName,
} from "@/lib/ffmpeg-client";
import { DropZone } from "@/components/DropZone";
import { ToolModeTabs } from "@/components/ToolModeTabs";

type Mode = "convert" | "trim";

export function AudioTool() {
  const [mode, setMode] = useState<Mode>("convert");
  const [outFmt, setOutFmt] = useState<"mp3" | "aac" | "wav">("mp3");
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("30");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [phase, setPhase] = useState<string | null>(null);

  const convert = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      setBusy(true);
      setMsg(null);
      setPhase("Загрузка FFmpeg…");
      const inName = safeVirtualInputName(file, ".wav");
      const outName = `out.${outFmt === "aac" ? "m4a" : outFmt}`;
      let ffmpeg: Awaited<ReturnType<typeof getFFmpeg>> | undefined;
      try {
        ffmpeg = await getFFmpeg();
        ffmpeg.on("log", () => {});
        ffmpeg.on("progress", ({ progress: p }) => {
          if (p >= 0 && p <= 1) {
            setPhase(`Конвертация… ${Math.round(p * 100)}%`);
          }
        });
        setPhase("Чтение файла…");
        await ffmpeg.writeFile(inName, await fetchFile(file));
        setPhase("Кодирование…");
        if (outFmt === "mp3") {
          await ffmpeg.exec([
            "-y",
            "-i",
            inName,
            "-acodec",
            "libmp3lame",
            "-q:a",
            "4",
            outName,
          ]);
        } else if (outFmt === "aac") {
          await ffmpeg.exec([
            "-y",
            "-i",
            inName,
            "-acodec",
            "aac",
            "-b:a",
            "192k",
            outName,
          ]);
        } else {
          await ffmpeg.exec([
            "-y",
            "-i",
            inName,
            "-acodec",
            "pcm_s16le",
            "-ar",
            "48000",
            outName,
          ]);
        }
        const data = await ffmpeg.readFile(outName);
        const bytes = new Uint8Array(data as Uint8Array);
        const mime =
          outFmt === "mp3"
            ? "audio/mpeg"
            : outFmt === "aac"
              ? "audio/mp4"
              : "audio/wav";
        const ext = outFmt === "aac" ? "m4a" : outFmt;
        saveAs(
          new Blob([bytes], { type: mime }),
          file.name.replace(/\.[^.]+$/, "") + "." + ext,
        );
        setMsg("Конвертация завершена.");
        setPhase(null);
      } catch (e) {
        console.error(e);
        resetFFmpeg();
        setMsg(
          e instanceof Error
            ? e.message
            : "Ошибка конвертации. Попробуйте WAV или обновите страницу.",
        );
        setPhase(null);
      } finally {
        if (ffmpeg) {
          try {
            await ffmpeg.deleteFile(inName);
          } catch {
            /* ignore */
          }
          try {
            await ffmpeg.deleteFile(outName);
          } catch {
            /* ignore */
          }
        }
        setBusy(false);
      }
    },
    [outFmt],
  );

  const trim = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      const s = parseFloat(start.replace(",", "."));
      const e = parseFloat(end.replace(",", "."));
      if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) {
        setMsg(
          "Укажите корректное время: начало (сек) должно быть меньше конца.",
        );
        return;
      }
      const duration = e - s;
      setBusy(true);
      setMsg(null);
      setPhase("Загрузка FFmpeg…");
      const inName = safeVirtualInputName(file, ".bin");
      const outName = "trim-out.mp3";
      let ffmpeg: Awaited<ReturnType<typeof getFFmpeg>> | undefined;
      try {
        ffmpeg = await getFFmpeg();
        ffmpeg.on("progress", ({ progress: p }) => {
          if (p >= 0 && p <= 1) {
            setPhase(`Обрезка… ${Math.round(p * 100)}%`);
          }
        });
        setPhase("Чтение файла…");
        await ffmpeg.writeFile(inName, await fetchFile(file));
        setPhase("Вырезка фрагмента…");
        await ffmpeg.exec([
          "-y",
          "-ss",
          String(s),
          "-i",
          inName,
          "-t",
          String(duration),
          "-acodec",
          "libmp3lame",
          "-q:a",
          "4",
          outName,
        ]);
        const data = await ffmpeg.readFile(outName);
        saveAs(
          new Blob([new Uint8Array(data as Uint8Array)], {
            type: "audio/mpeg",
          }),
          file.name.replace(/\.[^.]+$/, "") + "-trim.mp3",
        );
        setMsg(
          `Фрагмент ${s}–${e} с (${duration.toFixed(1)} с) сохранён как MP3.`,
        );
        setPhase(null);
      } catch (err) {
        console.error(err);
        resetFFmpeg();
        setMsg(
          err instanceof Error
            ? err.message
            : "Ошибка обрезки. Попробуйте WAV/MP3 или обновите страницу.",
        );
        setPhase(null);
      } finally {
        if (ffmpeg) {
          try {
            await ffmpeg.deleteFile(inName);
          } catch {
            /* ignore */
          }
          try {
            await ffmpeg.deleteFile(outName);
          } catch {
            /* ignore */
          }
        }
        setBusy(false);
      }
    },
    [start, end],
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-600 dark:text-stone-400">
        Первый раз подгружается FFmpeg.wasm. Для обрезки укажите секунды от
        начала трека; при сбое попробуйте MP3/WAV.
      </p>
      <ToolModeTabs
        ariaLabel="Режим аудио"
        value={mode}
        onChange={setMode}
        tabs={[
          { id: "convert", label: "Конвертация" },
          { id: "trim", label: "Обрезка" },
        ]}
      />

      {mode === "convert" ? (
        <div className="space-y-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-stone-600 dark:text-stone-400">
              Формат выхода
            </span>
            <select
              value={outFmt}
              onChange={(e) => setOutFmt(e.target.value as typeof outFmt)}
              className="field-input max-w-xs"
            >
              <option value="mp3">MP3</option>
              <option value="aac">AAC (M4A)</option>
              <option value="wav">WAV</option>
            </select>
          </label>
          <DropZone onFiles={convert} accept="audio/*" multiple={false} />
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-stone-50/50 p-4 dark:border-stone-700 dark:bg-stone-900/30">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            <strong>Начало</strong> и <strong>Конец</strong> — время в секундах от
            начала файла; сохраняется участок [начало, конец).
          </p>
          <div className="flex flex-wrap gap-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="field-label">Начало (сек)</span>
              <input
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="field-input w-32"
                inputMode="decimal"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="field-label">Конец (сек)</span>
              <input
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="field-input w-32"
                inputMode="decimal"
              />
            </label>
          </div>
          <DropZone onFiles={trim} accept="audio/*" multiple={false} />
        </div>
      )}

      {busy && phase ? (
        <p className="text-sm text-teal-700 dark:text-teal-400">{phase}</p>
      ) : null}
      {busy && !phase ? (
        <p className="text-sm text-teal-700 dark:text-teal-400">Обработка…</p>
      ) : null}
      {msg ? (
        <p className="text-sm text-stone-700 dark:text-stone-300">{msg}</p>
      ) : null}
    </div>
  );
}
