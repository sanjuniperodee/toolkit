"use client";

import { useCallback, useState } from "react";
import QRCode from "qrcode";

export function QrTool() {
  const [value, setValue] = useState("https://");
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setMsg(null);
    try {
      const url = await QRCode.toDataURL(value, {
        width: 320,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      });
      setDataUrl(url);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Ошибка генерации");
    }
  }, [value]);

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-zinc-600 dark:text-zinc-400">
          Текст, ссылка или данные
        </span>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={4}
          className="rounded-lg border border-zinc-300 bg-white p-3 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <button
        type="button"
        onClick={generate}
        className="btn-primary"
      >
        Сгенерировать QR
      </button>
      {msg ? <p className="text-sm text-red-600">{msg}</p> : null}
      {dataUrl ? (
        <div className="flex flex-col items-start gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl} alt="QR code" width={320} height={320} />
          <a
            href={dataUrl}
            download="qrcode.png"
            className="text-sm text-teal-700 underline dark:text-teal-400"
          >
            Скачать PNG
          </a>
        </div>
      ) : null}
    </div>
  );
}
