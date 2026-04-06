"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatMoneyAmount,
  SUPPORTED_CURRENCIES,
  useLocale,
} from "@/context/LocaleContext";
import {
  annuityPayment,
  computeKzIpSimplified,
  computeKzPayrollMonthly,
  computeKzSelfEmployed,
  computeKzToo,
  depositCompoundMonthly,
  differentiatedSchedule,
  estimateGrossForTargetNet,
  KZ_FINANCE_2026,
  type KzSelfEmployedRegime,
} from "@/lib/kz-finance-2026";
import { toolHref } from "@/lib/paths";

const CALC_LINKS = [
  {
    href: "salary" as const,
    titleKey: "hubSalary" as const,
    lineKey: "hubSalaryLine" as const,
  },
  {
    href: "business" as const,
    titleKey: "hubBusiness" as const,
    lineKey: "hubBusinessLine" as const,
  },
  {
    href: "loan" as const,
    titleKey: "hubLoan" as const,
    lineKey: "hubLoanLine" as const,
  },
  {
    href: "deposit" as const,
    titleKey: "hubDeposit" as const,
    lineKey: "hubDepositLine" as const,
  },
  {
    href: "percent" as const,
    titleKey: "hubPercent" as const,
    lineKey: "hubPercentLine" as const,
  },
  {
    href: "tax" as const,
    titleKey: "hubTax" as const,
    lineKey: "hubTaxLine" as const,
  },
  {
    href: "bmi" as const,
    titleKey: "hubBmi" as const,
    lineKey: "hubBmiLine" as const,
  },
] as const;

const DEFAULT_LOAN: Record<string, number> = {
  KZT: 15_000_000,
  USD: 10_000,
  EUR: 9_000,
  RUB: 1_000_000,
  GBP: 8_000,
};

const KZT = "KZT";

function LegalDetails({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: readonly string[];
}) {
  return (
    <details className="group rounded-2xl border border-stone-200/90 bg-stone-50/80 p-4 text-stone-700 dark:border-stone-700 dark:bg-stone-900/40 dark:text-stone-300">
      <summary className="cursor-pointer list-none font-semibold text-stone-800 outline-none marker:content-none dark:text-stone-100 [&::-webkit-details-marker]:hidden">
        <span className="underline decoration-stone-300 decoration-dotted underline-offset-2 group-open:decoration-teal-500/80">
          {title}
        </span>
      </summary>
      <div className="mt-3 space-y-2.5 text-sm leading-relaxed">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </details>
  );
}

function BusinessCalc() {
  const { t, numberLocale } = useLocale();
  const [kind, setKind] = useState<"self" | "ip" | "too">("self");
  const [selfPeriod, setSelfPeriod] = useState<"month" | "year">("month");
  const [selfRegime, setSelfRegime] = useState<KzSelfEmployedRegime>("standard");
  const [selfIncome, setSelfIncome] = useState(500_000);
  const [ipRevenue, setIpRevenue] = useState(1_000_000);
  const [ipRateMode, setIpRateMode] = useState<"preset" | "manual">("preset");
  const [ipPreset, setIpPreset] = useState<"4" | "2">("4");
  const [ipCustomPct, setIpCustomPct] = useState(4);
  const [ipFixed, setIpFixed] = useState(false);
  const [tooProfit, setTooProfit] = useState(500_000);
  const [tooPayroll, setTooPayroll] = useState(800_000);
  const [citPct, setCitPct] = useState(20);
  const [socialPct, setSocialPct] = useState(6);

  const self = useMemo(
    () => computeKzSelfEmployed(selfIncome, selfPeriod, selfRegime),
    [selfIncome, selfPeriod, selfRegime],
  );

  const ip = useMemo(() => {
    let r: number;
    if (ipRateMode === "manual") {
      r = Math.min(100, Math.max(0, ipCustomPct)) / 100;
    } else {
      r =
        ipPreset === "4"
          ? KZ_FINANCE_2026.ipRnpRateDefault
          : KZ_FINANCE_2026.ipRnpRateReduced;
    }
    return computeKzIpSimplified(ipRevenue, r, ipFixed);
  }, [ipRevenue, ipRateMode, ipCustomPct, ipPreset, ipFixed]);

  const too = useMemo(
    () =>
      computeKzToo(tooProfit, tooPayroll, citPct / 100, socialPct / 100),
    [tooProfit, tooPayroll, citPct, socialPct],
  );

  const capAmount = self.capMrp * KZ_FINANCE_2026.mrp;
  const ratePct = (self.effectiveRate * 100).toFixed(0);

  return (
    <div className="space-y-6">
      <p className="text-sm text-teal-800/90 dark:text-teal-200/90">
        {t.calc.kzTengeOnly}
      </p>

      <label className="flex max-w-md flex-col gap-1">
        <span className="field-label">{t.calc.businessKindLabel}</span>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as "self" | "ip" | "too")}
          className="field-input"
        >
          <option value="self">{t.calc.businessKindSelf}</option>
          <option value="ip">{t.calc.businessKindIp}</option>
          <option value="too">{t.calc.businessKindToo}</option>
        </select>
      </label>

      {kind === "self" && (
        <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
          <fieldset className="flex flex-col gap-2">
            <legend className="field-label mb-1">{t.calc.businessSelfRegime}</legend>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-self-reg"
                checked={selfRegime === "standard"}
                onChange={() => setSelfRegime("standard")}
                className="accent-teal-600"
              />
              {t.calc.businessSelfRegimeStandard}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-self-reg"
                checked={selfRegime === "reduced"}
                onChange={() => setSelfRegime("reduced")}
                className="accent-teal-600"
              />
              {t.calc.businessSelfRegimeReduced}
            </label>
          </fieldset>
          <fieldset className="flex flex-wrap gap-4">
            <legend className="field-label mb-2 w-full">
              {t.calc.businessPeriod}
            </legend>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-self-p"
                checked={selfPeriod === "month"}
                onChange={() => setSelfPeriod("month")}
                className="accent-teal-600"
              />
              {t.calc.businessPeriodMonth}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-self-p"
                checked={selfPeriod === "year"}
                onChange={() => setSelfPeriod("year")}
                className="accent-teal-600"
              />
              {t.calc.businessPeriodYear}
            </label>
          </fieldset>
          <label className="flex max-w-md flex-col gap-1">
            <span className="field-label">{t.calc.businessSelfIncome}</span>
            <input
              type="number"
              min={0}
              value={selfIncome}
              onChange={(e) => setSelfIncome(Number(e.target.value))}
              className="field-input"
            />
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t.calc.businessSelfIncomeHelp}
            </span>
          </label>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {t.calc.businessSelfCap}:{" "}
            <strong>
              {formatMoneyAmount(self.taxableBase, KZT, numberLocale, 0)}
            </strong>{" "}
            / {self.capMrp} МРП ·{" "}
            {formatMoneyAmount(capAmount, KZT, numberLocale, 0)}
          </p>
          <p className="text-lg text-stone-800 dark:text-stone-100">
            {t.calc.businessSelfUnified} ({ratePct}%):{" "}
            <strong>
              {formatMoneyAmount(self.combinedTax, KZT, numberLocale, 0)}
            </strong>
          </p>
          {selfPeriod === "year" && (
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {t.calc.businessSelfEquivMonthly}:{" "}
              <strong>
                {formatMoneyAmount(
                  self.combinedTaxMonthlyEquiv,
                  KZT,
                  numberLocale,
                  0,
                )}
              </strong>
            </p>
          )}
          <div className="rounded-xl border border-stone-200/90 bg-stone-50/80 p-3 text-sm dark:border-stone-700 dark:bg-stone-900/40">
            <p className="mb-2 font-medium text-stone-700 dark:text-stone-300">
              {t.calc.businessSelfBreakdown}
            </p>
            <dl className="grid gap-2 sm:grid-cols-2">
              <dt className="text-stone-500">{t.calc.businessSelfOpv}</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-100">
                {formatMoneyAmount(self.opv, KZT, numberLocale, 0)}
              </dd>
              <dt className="text-stone-500">{t.calc.businessSelfOpvr}</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-100">
                {self.opvr === 0 ? "—" : formatMoneyAmount(self.opvr, KZT, numberLocale, 0)}
              </dd>
              <dt className="text-stone-500">{t.calc.businessSelfOsms}</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-100">
                {formatMoneyAmount(self.osms, KZT, numberLocale, 0)}
              </dd>
              <dt className="text-stone-500">{t.calc.businessSelfSoc}</dt>
              <dd className="font-medium text-stone-800 dark:text-stone-100">
                {formatMoneyAmount(self.social, KZT, numberLocale, 0)}
              </dd>
            </dl>
          </div>
        </div>
      )}

      {kind === "ip" && (
        <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
          <label className="flex max-w-md flex-col gap-1">
            <span className="field-label">{t.calc.businessIpRevenue}</span>
            <input
              type="number"
              min={0}
              value={ipRevenue}
              onChange={(e) => setIpRevenue(Number(e.target.value))}
              className="field-input"
            />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="field-label mb-1">{t.calc.businessIpRateMode}</legend>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-ip-mode"
                checked={ipRateMode === "preset"}
                onChange={() => setIpRateMode("preset")}
                className="accent-teal-600"
              />
              {t.calc.businessIpRatePreset}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="biz-ip-mode"
                checked={ipRateMode === "manual"}
                onChange={() => setIpRateMode("manual")}
                className="accent-teal-600"
              />
              {t.calc.businessIpRateManual}
            </label>
          </fieldset>
          {ipRateMode === "preset" ? (
            <label className="flex max-w-md flex-col gap-1">
              <span className="field-label">{t.calc.businessIpRateLabel}</span>
              <select
                value={ipPreset}
                onChange={(e) => setIpPreset(e.target.value as "4" | "2")}
                className="field-input"
              >
                <option value="4">{t.calc.businessIpRate4}</option>
                <option value="2">{t.calc.businessIpRate2}</option>
              </select>
            </label>
          ) : (
            <label className="flex max-w-xs flex-col gap-1">
              <span className="field-label">{t.calc.businessIpCustomPct}</span>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={ipCustomPct}
                onChange={(e) => setIpCustomPct(Number(e.target.value))}
                className="field-input"
              />
            </label>
          )}
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={ipFixed}
              onChange={(e) => setIpFixed(e.target.checked)}
              className="mt-0.5 accent-teal-600"
            />
            <span>{t.calc.businessIpFixedToggle}</span>
          </label>
          <p className="text-stone-800 dark:text-stone-100">
            {t.calc.businessIpRnpTax}:{" "}
            <strong>
              {formatMoneyAmount(ip.rnpTax, KZT, numberLocale, 0)}
            </strong>
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {t.calc.businessIpAnnualHint}:{" "}
            {formatMoneyAmount(ip.rnpTax * 12, KZT, numberLocale, 0)}
          </p>
          {ipFixed && (
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {t.calc.businessIpFixedLine}:{" "}
              {formatMoneyAmount(ip.fixedMonthly, KZT, numberLocale, 0)}
            </p>
          )}
          <p className="text-lg font-semibold text-teal-800 dark:text-teal-200">
            {t.calc.businessIpTotal}:{" "}
            {formatMoneyAmount(ip.totalMonthly, KZT, numberLocale, 0)}
          </p>
        </div>
      )}

      {kind === "too" && (
        <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
          <label className="flex max-w-md flex-col gap-1">
            <span className="field-label">{t.calc.businessTooProfit}</span>
            <input
              type="number"
              value={tooProfit}
              onChange={(e) => setTooProfit(Number(e.target.value))}
              className="field-input"
            />
          </label>
          <div className="max-w-md">
            <span className="field-label">{t.calc.businessTooCitPct}</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {[20, 25, 3, 5, 10].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCitPct(p)}
                  className={`rounded-lg border px-2.5 py-1 text-sm transition ${
                    citPct === p
                      ? "border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-600 dark:bg-teal-950/50 dark:text-teal-100"
                      : "border-stone-200 bg-white text-stone-700 hover:border-teal-300 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-200"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
            <input
              type="number"
              min={0}
              max={50}
              step="0.1"
              value={citPct}
              onChange={(e) => setCitPct(Number(e.target.value))}
              className="field-input mt-2"
            />
          </div>
          <label className="flex max-w-md flex-col gap-1">
            <span className="field-label">{t.calc.businessTooPayroll}</span>
            <input
              type="number"
              min={0}
              value={tooPayroll}
              onChange={(e) => setTooPayroll(Number(e.target.value))}
              className="field-input"
            />
          </label>
          <div className="max-w-md">
            <span className="field-label">{t.calc.businessTooSocialPct}</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {[6, 11].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSocialPct(p)}
                  className={`rounded-lg border px-2.5 py-1 text-sm transition ${
                    socialPct === p
                      ? "border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-600 dark:bg-teal-950/50 dark:text-teal-100"
                      : "border-stone-200 bg-white text-stone-700 hover:border-teal-300 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-200"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
            <input
              type="number"
              min={0}
              max={30}
              step="0.1"
              value={socialPct}
              onChange={(e) => setSocialPct(Number(e.target.value))}
              className="field-input mt-2"
            />
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {t.calc.businessTooSocialHint}
            </p>
          </div>
          <p className="text-stone-800 dark:text-stone-100">
            {t.calc.businessTooCit} ({citPct}%):{" "}
            <strong>
              {formatMoneyAmount(too.cit, KZT, numberLocale, 0)}
            </strong>
          </p>
          <p className="text-stone-800 dark:text-stone-100">
            {t.calc.businessTooSocial} ({socialPct}%):{" "}
            <strong>
              {formatMoneyAmount(too.socialTax, KZT, numberLocale, 0)}
            </strong>
          </p>
          <p className="text-lg font-semibold text-teal-800 dark:text-teal-200">
            {t.calc.businessTooTotal}:{" "}
            {formatMoneyAmount(too.total, KZT, numberLocale, 0)}
          </p>
        </div>
      )}

      <p className="text-xs text-stone-500 dark:text-stone-400">
        {t.calc.disclaimerShort}
      </p>

      <LegalDetails
        title={t.calc.businessLegalTitle}
        paragraphs={t.calc.businessLegalBody}
      />
    </div>
  );
}

function bmiCategory(bmi: number, locale: string): string {
  if (locale.startsWith("en")) {
    if (bmi < 18.5) return "underweight";
    if (bmi < 25) return "normal";
    if (bmi < 30) return "overweight";
    return "obesity";
  }
  if (locale.startsWith("kk")) {
    if (bmi < 18.5) return "салмақ аз";
    if (bmi < 25) return "норма";
    if (bmi < 30) return "арттық";
    return "семіздік";
  }
  if (bmi < 18.5) return "недостаточный вес";
  if (bmi < 25) return "норма";
  if (bmi < 30) return "избыток";
  return "ожирение";
}

function SalaryCalc() {
  const { t, numberLocale } = useLocale();
  const [mode, setMode] = useState<"gross" | "net">("gross");
  const [gross, setGross] = useState(500_000);
  const [net, setNet] = useState(400_000);
  const [std, setStd] = useState(true);

  const fromGross = useMemo(
    () => computeKzPayrollMonthly({ grossMonthly: gross, applyStandardDeduction: std }),
    [gross, std],
  );

  const derivedGross = useMemo(
    () => estimateGrossForTargetNet(net, std),
    [net, std],
  );

  const fromNet = useMemo(
    () =>
      computeKzPayrollMonthly({
        grossMonthly: derivedGross,
        applyStandardDeduction: std,
      }),
    [derivedGross, std],
  );

  const display =
    mode === "gross"
      ? fromGross
      : { ...fromNet, grossMonthly: derivedGross };

  return (
    <div className="space-y-5">
      <p className="text-sm text-teal-800/90 dark:text-teal-200/90">
        {t.calc.kzTengeOnly}
      </p>

      <div className="space-y-5 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
      <fieldset className="flex flex-wrap gap-4">
        <legend className="field-label mb-2 w-full">{t.calc.salaryMode}</legend>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="radio"
            name="salary-mode"
            checked={mode === "gross"}
            onChange={() => setMode("gross")}
            className="accent-teal-600"
          />
          {t.calc.salaryGrossToNet}
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="radio"
            name="salary-mode"
            checked={mode === "net"}
            onChange={() => setMode("net")}
            className="accent-teal-600"
          />
          {t.calc.salaryNetToGross}
        </label>
      </fieldset>

      <label className="flex max-w-md flex-col gap-1">
        <span className="field-label">
          {mode === "gross" ? t.calc.salaryGross : t.calc.salaryNet}
        </span>
        <input
          type="number"
          min={0}
          step={1000}
          value={mode === "gross" ? gross : net}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (mode === "gross") setGross(v);
            else setNet(v);
          }}
          className="field-input"
        />
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={std}
          onChange={(e) => setStd(e.target.checked)}
          className="accent-teal-600"
        />
        {t.calc.salaryStdDeduction}
      </label>

      <dl className="grid gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-4 text-sm dark:border-stone-700 dark:bg-stone-900/50 sm:grid-cols-2">
        {mode === "net" && (
          <div className="sm:col-span-2">
            <dt className="text-stone-500 dark:text-stone-400">
              {t.calc.salaryGross}
            </dt>
            <dd className="text-lg font-semibold text-stone-900 dark:text-stone-50">
              {formatMoneyAmount(display.grossMonthly, KZT, numberLocale, 0)}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-stone-500 dark:text-stone-400">{t.calc.salaryOpv}</dt>
          <dd className="font-medium text-stone-800 dark:text-stone-100">
            {formatMoneyAmount(display.opv, KZT, numberLocale, 0)}
          </dd>
        </div>
        <div>
          <dt className="text-stone-500 dark:text-stone-400">{t.calc.salaryVosms}</dt>
          <dd className="font-medium text-stone-800 dark:text-stone-100">
            {formatMoneyAmount(display.vosms, KZT, numberLocale, 0)}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-stone-500 dark:text-stone-400">
            {t.calc.salaryTaxable}
          </dt>
          <dd className="font-medium text-stone-800 dark:text-stone-100">
            {formatMoneyAmount(display.taxableMonthly, KZT, numberLocale, 0)}
          </dd>
        </div>
        <div>
          <dt className="text-stone-500 dark:text-stone-400">{t.calc.salaryIpn}</dt>
          <dd className="font-medium text-stone-800 dark:text-stone-100">
            {formatMoneyAmount(display.ipnMonthly, KZT, numberLocale, 0)}
          </dd>
        </div>
        <div>
          <dt className="text-stone-500 dark:text-stone-400">
            {t.calc.salaryAnnualTaxable}
          </dt>
          <dd className="font-medium text-stone-800 dark:text-stone-100">
            {formatMoneyAmount(display.annualTaxable, KZT, numberLocale, 0)}
          </dd>
        </div>
        <div className="sm:col-span-2 border-t border-stone-200 pt-3 dark:border-stone-700">
          <dt className="text-stone-500 dark:text-stone-400">
            {t.calc.salaryNetResult}
          </dt>
          <dd className="text-xl font-semibold text-teal-800 dark:text-teal-200">
            {formatMoneyAmount(display.netMonthly, KZT, numberLocale, 0)}
          </dd>
        </div>
      </dl>

      <p className="text-xs text-stone-500 dark:text-stone-400">
        {t.calc.salaryMrpNote}
        {KZ_FINANCE_2026.mrp.toLocaleString()} ₸ · {t.calc.disclaimerShort}
      </p>
      </div>

      <LegalDetails
        title={t.calc.salaryLegalTitle}
        paragraphs={t.calc.salaryLegalBody}
      />
    </div>
  );
}

function DepositCalc() {
  const { t, numberLocale } = useLocale();
  const [principal, setPrincipal] = useState(1_000_000);
  const [rate, setRate] = useState(14);
  const [months, setMonths] = useState(12);

  const { amount, interest } = useMemo(
    () => depositCompoundMonthly(principal, rate, months),
    [principal, rate, months],
  );

  return (
    <div className="space-y-5">
      <p className="text-sm text-teal-800/90 dark:text-teal-200/90">
        {t.calc.kzTengeOnly}
      </p>
      <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.depositPrincipal}</span>
          <input
            type="number"
            min={0}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.depositRate}</span>
          <input
            type="number"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.depositMonths}</span>
          <input
            type="number"
            min={1}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="field-input"
          />
        </label>
      </div>
      <p className="text-lg text-stone-800 dark:text-stone-100">
        {t.calc.depositResult}:{" "}
        <strong>{formatMoneyAmount(amount, KZT, numberLocale, 2)}</strong>
      </p>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        {t.calc.depositInterest}:{" "}
        {formatMoneyAmount(interest, KZT, numberLocale, 2)}
      </p>
      </div>
      <LegalDetails
        title={t.calc.depositLegalTitle}
        paragraphs={t.calc.depositLegalBody}
      />
    </div>
  );
}

function LoanCalc() {
  const { t, currency, setCurrency, numberLocale, ready } = useLocale();
  const [sum, setSum] = useState(1_000_000);
  const [rate, setRate] = useState(12);
  const [months, setMonths] = useState(24);
  const [loanType, setLoanType] = useState<"annuity" | "diff">("annuity");

  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- сумма по умолчанию под выбранную валюту (шапка или селект)
    setSum(DEFAULT_LOAN[currency] ?? 1_000_000);
  }, [ready, currency]);

  const annuity = useMemo(
    () => annuityPayment(sum, rate, months),
    [sum, rate, months],
  );

  const diff = useMemo(
    () => differentiatedSchedule(sum, rate, months),
    [sum, rate, months],
  );

  const total = loanType === "annuity" ? annuity * months : diff.total;

  return (
    <div className="space-y-5">
      <div className="space-y-5 rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm dark:border-stone-700 dark:bg-stone-900/50">
      <label className="flex max-w-xs flex-col gap-1">
        <span className="field-label">{t.calc.currency}</span>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="field-input"
        >
          {SUPPORTED_CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        {t.calc.loanNbrkHint}
      </p>

      <label className="flex max-w-md flex-col gap-1">
        <span className="field-label">{t.calc.loanType}</span>
        <select
          value={loanType}
          onChange={(e) =>
            setLoanType(e.target.value as "annuity" | "diff")
          }
          className="field-input"
        >
          <option value="annuity">{t.calc.loanTypeAnnuity}</option>
          <option value="diff">{t.calc.loanTypeDiff}</option>
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.loanAmount}</span>
          <input
            type="number"
            min={0}
            value={sum}
            onChange={(e) => setSum(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.loanRate}</span>
          <input
            type="number"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.loanMonths}</span>
          <input
            type="number"
            min={1}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="field-input"
          />
        </label>
      </div>

      <p className="text-lg text-stone-800 dark:text-stone-100">
        {loanType === "annuity" ? (
          <>
            {t.calc.loanPayment}:{" "}
            <strong>
              {formatMoneyAmount(annuity, currency, numberLocale, 0)}
            </strong>{" "}
            {t.calc.loanPerMonth}
          </>
        ) : (
          <>
            {t.calc.loanFirstPayment}:{" "}
            <strong>
              {formatMoneyAmount(diff.firstPayment, currency, numberLocale, 0)}
            </strong>
            {" · "}
            {t.calc.loanLastPayment}:{" "}
            <strong>
              {formatMoneyAmount(diff.lastPayment, currency, numberLocale, 0)}
            </strong>
          </>
        )}
      </p>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        {t.calc.loanTotal}:{" "}
        {formatMoneyAmount(total, currency, numberLocale, 0)}. {t.calc.loanNote}
      </p>
      </div>

      <LegalDetails
        title={t.calc.loanLegalTitle}
        paragraphs={t.calc.loanLegalBody}
      />
    </div>
  );
}

function BmiCalc() {
  const { t, numberLocale } = useLocale();
  const [h, setH] = useState(175);
  const [w, setW] = useState(70);
  const bmi = w / (h / 100) ** 2;
  const label = bmiCategory(bmi, numberLocale);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.bmiHeight}</span>
          <input
            type="number"
            min={1}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.bmiWeight}</span>
          <input
            type="number"
            min={1}
            step="0.1"
            value={w}
            onChange={(e) => setW(Number(e.target.value))}
            className="field-input"
          />
        </label>
      </div>
      <p className="text-lg text-stone-800 dark:text-stone-100">
        {t.calc.bmiResult}: <strong>{bmi.toFixed(1)}</strong> — {label}
      </p>
    </div>
  );
}

function PercentCalc() {
  const { t, numberLocale } = useLocale();
  const [a, setA] = useState(1000);
  const [p, setP] = useState(15);
  const part = (a * p) / 100;
  const total = a + part;
  const fmt = (n: number) =>
    new Intl.NumberFormat(numberLocale, { maximumFractionDigits: 4 }).format(n);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.percentBase}</span>
          <input
            type="number"
            value={a}
            onChange={(e) => setA(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.percentOf}</span>
          <input
            type="number"
            value={p}
            onChange={(e) => setP(Number(e.target.value))}
            className="field-input"
          />
        </label>
      </div>
      <p className="text-stone-800 dark:text-stone-100">
        {p}% {t.calc.percentPart} {fmt(a)} = <strong>{fmt(part)}</strong>
      </p>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        {t.calc.percentIncreased} {p}%: <strong>{fmt(total)}</strong>
      </p>
    </div>
  );
}

function TaxCalc() {
  const { t, currency, numberLocale } = useLocale();
  const [income, setIncome] = useState(100_000);
  const [rateT, setRateT] = useState(13);
  const tax = (income * rateT) / 100;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.taxBase}</span>
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(Number(e.target.value))}
            className="field-input"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">{t.calc.taxRate}</span>
          <input
            type="number"
            value={rateT}
            onChange={(e) => setRateT(Number(e.target.value))}
            className="field-input"
          />
        </label>
      </div>
      <p className="text-stone-800 dark:text-stone-100">
        {t.calc.taxResult}:{" "}
        <strong>
          {formatMoneyAmount(tax, currency, numberLocale, 2)}
        </strong>
      </p>
      <p className="text-xs text-stone-500 dark:text-stone-400">
        {t.calc.taxNote}
      </p>
    </div>
  );
}

type CalcToolProps = {
  segment?: string;
};

export function CalcTool({ segment }: CalcToolProps) {
  const { t } = useLocale();

  if (!segment) {
    return (
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          {t.calc.hubIntro}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CALC_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={toolHref("calc", [l.href])}
                className="group flex h-full flex-col rounded-2xl border border-stone-200/90 bg-white/90 px-4 py-4 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300/80 hover:shadow-md dark:border-stone-700 dark:bg-stone-900/60 dark:hover:border-teal-700/50"
              >
                <span className="font-semibold text-stone-800 dark:text-stone-100">
                  {t.calc[l.titleKey]}
                </span>
                <span className="mt-1.5 text-xs font-normal leading-snug text-stone-500 dark:text-stone-400">
                  {t.calc[l.lineKey]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (segment === "salary") return <SalaryCalc />;
  if (segment === "business") return <BusinessCalc />;
  if (segment === "loan") return <LoanCalc />;
  if (segment === "deposit") return <DepositCalc />;
  if (segment === "bmi") return <BmiCalc />;
  if (segment === "percent") return <PercentCalc />;
  if (segment === "tax") return <TaxCalc />;

  return <p className="text-sm text-stone-600">—</p>;
}
