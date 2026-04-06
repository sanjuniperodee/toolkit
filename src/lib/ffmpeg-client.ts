import type { FFmpeg } from "@ffmpeg/ffmpeg";

const CORE_VERSION = "0.12.6";
/** Прямые URL без blob: — иначе Turbopack/Next ругается на dynamic import() в worker. */
const CORE_JS = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/esm/ffmpeg-core.js`;
const CORE_WASM = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/esm/ffmpeg-core.wasm`;

/**
 * Сам пакет @ffmpeg/ffmpeg не бандлим: внутри Worker(new URL(..., import.meta.url)) —
 * Webpack не может разрешить worker в node_modules. Загрузка с unpkg в рантайме браузера.
 */
async function loadFFmpegClass(): Promise<new () => FFmpeg> {
  /** URL-литерал: при смене версии `@ffmpeg/ffmpeg` в package.json обновите и этот путь. */
  const mod = await import(
    /* webpackIgnore: true */
    "https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/esm/index.js"
  );
  return mod.FFmpeg as new () => FFmpeg;
}

let loadPromise: Promise<FFmpeg> | null = null;

/** Сброс при ошибке загрузки — следующий вызов попробует снова. */
export function resetFFmpeg(): void {
  loadPromise = null;
}

/** Одна загрузка FFmpeg.wasm на вкладку (тяжёлая первичная загрузка). */
export function getFFmpeg(): Promise<FFmpeg> {
  if (!loadPromise) {
    loadPromise = (async () => {
      const FFmpegClass = await loadFFmpegClass();
      const ffmpeg = new FFmpegClass();
      try {
        if (ffmpeg.loaded) return ffmpeg;
        await ffmpeg.load({
          coreURL: CORE_JS,
          wasmURL: CORE_WASM,
        });
        return ffmpeg;
      } catch (e) {
        resetFFmpeg();
        throw e;
      }
    })();
  }
  return loadPromise;
}

/** Безопасное имя файла для виртуальной ФС (латиница, цифры, одно расширение). */
export function safeVirtualInputName(file: File, fallbackExt: string): string {
  const raw =
    file.name.includes(".") && file.name.lastIndexOf(".") > 0
      ? file.name.slice(file.name.lastIndexOf("."))
      : fallbackExt;
  const ext = raw.replace(/[^.a-z0-9]/gi, "").slice(0, 8) || fallbackExt;
  return `in_${Date.now()}${ext.startsWith(".") ? ext : `.${ext}`}`;
}
