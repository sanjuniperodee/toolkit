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

type AudioOut = "wav" | "mp3" | "aac";

export function VideoTool() {
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [audioOut, setAudioOut] = useState<AudioOut>("wav");

  const extract = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setLog(null);
    setProgressPct(null);
    setProgress("Загрузка FFmpeg…");
    const inName = safeVirtualInputName(file, ".mp4");
    const outName =
      audioOut === "wav"
        ? "out.wav"
        : audioOut === "mp3"
          ? "out.mp3"
          : "out.m4a";

    const onLog = ({ message }: { message: string }) => setLog(message);
    const onProgress = ({ progress: p }: { progress: number }) => {
      if (p >= 0 && p <= 1) {
        const pct = Math.round(p * 100);
        setProgressPct(pct);
        setProgress(`Кодирование… ${pct}%`);
      }
    };

    let ffmpeg: Awaited<ReturnType<typeof getFFmpeg>> | undefined;
    try {
      ffmpeg = await getFFmpeg();
      ffmpeg.on("log", onLog);
      ffmpeg.on("progress", onProgress);
      await ffmpeg.writeFile(inName, await fetchFile(file));
      setProgressPct(null);
      setProgress("Извлечение дорожки…");

      const args: string[] = ["-y", "-i", inName, "-vn"];
      if (audioOut === "wav") {
        args.push("-acodec", "pcm_s16le", "-ar", "48000", "-ac", "2", outName);
      } else if (audioOut === "mp3") {
        args.push("-acodec", "libmp3lame", "-q:a", "4", outName);
      } else {
        args.push("-acodec", "aac", "-b:a", "192k", outName);
      }

      await ffmpeg.exec(args);

      const data = await ffmpeg.readFile(outName);
      const bytes = new Uint8Array(data as Uint8Array);
      const ext = audioOut === "aac" ? "m4a" : audioOut;
      const mime =
        audioOut === "wav"
          ? "audio/wav"
          : audioOut === "mp3"
            ? "audio/mpeg"
            : "audio/mp4";
      saveAs(
        new Blob([bytes], { type: mime }),
        file.name.replace(/\.[^.]+$/, "") + `-audio.${ext}`,
      );
      setProgressPct(null);
      setProgress("Готово — файл скачан.");
    } catch (e) {
      console.error(e);
      resetFFmpeg();
      setProgressPct(null);
      setProgress(
        e instanceof Error
          ? e.message
          : "Ошибка. Попробуйте формат WAV или другой видеофайл (MP4/MOV/WebM).",
      );
    } finally {
      if (ffmpeg) {
        try {
          ffmpeg.off("log", onLog);
          ffmpeg.off("progress", onProgress);
        } catch {
          /* ignore */
        }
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
  }, [audioOut]);

  return (
    <div className="space-y-6">
      <ol className="list-inside list-decimal space-y-1 text-sm text-stone-600 dark:text-stone-400">
        <li>Выберите формат аудио (WAV — самый совместимый).</li>
        <li>Перетащите видеофайл или выберите его с диска.</li>
        <li>Дождитесь завершения и скачивания.</li>
      </ol>

      <p className="text-sm text-stone-600 dark:text-stone-400">
        Первый запуск скачивает FFmpeg.wasm с CDN.{" "}
        <strong>WAV</strong> обычно срабатывает без сюрпризов; MP3/AAC зависят
        от сборки кодеков.
      </p>

      <ToolModeTabs
        ariaLabel="Формат извлекаемого аудио"
        value={audioOut}
        onChange={setAudioOut}
        tabs={[
          { id: "wav", label: "WAV" },
          { id: "mp3", label: "MP3" },
          { id: "aac", label: "AAC (.m4a)" },
        ]}
      />

      <p className="text-xs text-stone-500 dark:text-stone-500">
        WAV — PCM без сжатия; MP3 — ламe; AAC — в контейнере .m4a.
      </p>

      <DropZone
        onFiles={extract}
        accept="video/*"
        multiple={false}
        description="MP4, MOV, WebM и другие форматы, которые поддерживает ваш браузер и FFmpeg."
      />

      <div
        className="min-h-[1.25rem]"
        aria-live="polite"
        aria-busy={busy}
      >
        {busy && progressPct !== null ? (
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Прогресс кодирования"
              className="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 transition-[width] duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-sm text-teal-700 dark:text-teal-400">
              {progress ?? "…"}
            </p>
          </div>
        ) : busy ? (
          <p className="text-sm text-teal-700 dark:text-teal-400">
            {progress ?? "…"}
          </p>
        ) : !busy && progress ? (
          <p className="text-sm text-stone-700 dark:text-stone-300">{progress}</p>
        ) : null}
      </div>

      {log ? (
        <details className="rounded-xl border border-stone-200/90 bg-stone-50/80 text-sm dark:border-stone-700 dark:bg-stone-900/40">
          <summary className="cursor-pointer px-3 py-2 font-medium text-stone-700 dark:text-stone-300">
            Технический лог FFmpeg
          </summary>
          <pre className="max-h-32 overflow-auto border-t border-stone-200/80 p-3 text-xs text-stone-600 dark:border-stone-700 dark:text-stone-400">
            {log}
          </pre>
        </details>
      ) : null}
    </div>
  );
}
