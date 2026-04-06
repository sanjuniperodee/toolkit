"use client";

import { useCallback, useMemo, useState } from "react";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = LOWER.toUpperCase();
const NUM = "0123456789";
const SYM = "!@#$%^&*()-_=+[]{}";

function pickCharset(upper: boolean, lower: boolean, num: boolean, sym: boolean) {
  let s = "";
  if (lower) s += LOWER;
  if (upper) s += UPPER;
  if (num) s += NUM;
  if (sym) s += SYM;
  return s || LOWER + NUM;
}

function generate(len: number, charset: string) {
  const out = new Uint8Array(len);
  crypto.getRandomValues(out);
  return Array.from(out, (b) => charset[b % charset.length]!).join("");
}

function strengthScore(pw: string) {
  let score = 0;
  if (pw.length >= 12) score += 2;
  else if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw)) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;
  return Math.min(5, score);
}

const STRENGTH_LABEL = ["очень слабо", "слабо", "средне", "хорошо", "отлично", "очень сильно"];

export function PassTool() {
  const [len, setLen] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [num, setNum] = useState(true);
  const [sym, setSym] = useState(true);
  const [password, setPassword] = useState("");
  const [check, setCheck] = useState("");

  const charset = useMemo(
    () => pickCharset(upper, lower, num, sym),
    [upper, lower, num, sym],
  );

  const roll = useCallback(() => {
    setPassword(generate(Math.max(4, Math.min(64, len)), charset));
  }, [len, charset]);

  const checkScore = strengthScore(check);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
          Генератор
        </h2>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-zinc-600 dark:text-zinc-400">Длина</span>
            <input
              type="number"
              min={4}
              max={64}
              value={len}
              onChange={(e) => setLen(Number(e.target.value))}
              className="w-24 rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={lower}
              onChange={(e) => setLower(e.target.checked)}
            />
            a–z
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={upper}
              onChange={(e) => setUpper(e.target.checked)}
            />
            A–Z
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={num}
              onChange={(e) => setNum(e.target.checked)}
            />
            Цифры
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={sym}
              onChange={(e) => setSym(e.target.checked)}
            />
            Символы
          </label>
        </div>
        <button
          type="button"
          onClick={roll}
          className="btn-primary"
        >
          Сгенерировать
        </button>
        {password ? (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900">
            {password}
          </div>
        ) : null}
        <p className="text-xs text-zinc-500">
          Генерация выполняется через crypto.getRandomValues в браузере; пароль
          никуда не отправляется.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
          Проверка надёжности
        </h2>
        <input
          type="password"
          value={check}
          onChange={(e) => setCheck(e.target.value)}
          placeholder="Введите пароль"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-900"
          autoComplete="off"
        />
        {check ? (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Оценка:{" "}
            <strong>{STRENGTH_LABEL[checkScore] ?? STRENGTH_LABEL[0]}</strong> (
            {checkScore}/5)
          </p>
        ) : null}
      </div>
    </div>
  );
}
