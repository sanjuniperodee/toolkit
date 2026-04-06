/**
 * Справочные величины и формулы для оценочных расчётов по РК (2026).
 * Источники: Налоговый кодекс РК (ред. с учётом прогрессивной шкалы ИПН),
 * официальные МРП/МЗП (гос. акты), методика удержаний ОПВ/ОСМС.
 *
 * Не является юридической или бухгалтерской консультацией — итог в бухучёте
 * может отличаться из‑за льгот, дополнительных вычетов, неполного месяца и т.д.
 */

export const KZ_FINANCE_2026 = {
  year: 2026,
  /** МРП (тг), 2026 */
  mrp: 4325,
  /** МЗП (тг), 2026 */
  mzp: 85_000,
  /** ОПВ работника, доля */
  opvRate: 0.1,
  /** Взносы работника на ОСМС (часто обозначают как долю от начисления), доля */
  vosmsRate: 0.02,
  /** Предел базы ОПВ: 50 МЗП */
  opvCapMzp: 50,
  /** Предел базы взносов работника на ОСМС: 10 МЗП (типичная модель) */
  vosmsCapMzp: 10,
  /** Стандартный налоговый вычет, МРП/мес. */
  standardDeductionMrp: 30,
  /** Порог годового налогооблагаемого дохода для прогрессии ИПН, МРП */
  ipnBracketMrp: 8500,
  /** Ставки ИПН по прогрессивной шкале */
  ipnRateLow: 0.1,
  ipnRateHigh: 0.15,
  /** Базовая ставка НБ РК (справочно для кредитов), доля годовых */
  nbrkBaseRateAnnual: 0.18,

  /** СНР самозанятые: предел дохода, МРП/мес. (типичная модель лимита) */
  selfEmployedCapMonthlyMrp: 300,
  /** СНР: предел дохода, МРП/год (= 300×12) */
  selfEmployedCapYearlyMrp: 3600,
  /** СНР: совокупная ставка единого платежа (полный пакет), доля */
  selfEmployedCombinedRate: 0.04,
  /** СНР: льготная категория без ОПВР (оценочно 3%) */
  selfEmployedCombinedRateReduced: 0.03,
  /** Оценочная разбивка 4% (по пояснениям к режиму; сумма = 4%) */
  selfEmployedShareOpv: 0.01,
  selfEmployedShareOpvr: 0.01,
  selfEmployedShareOsms: 0.01,
  selfEmployedShareSocial: 0.01,

  /** ИП РНП: базовая ставка с дохода */
  ipRnpRateDefault: 0.04,
  ipRnpRateReduced: 0.02,
  /**
   * Типовой ориентир фикс. взносов ИП за себя в месяц (публикации 2026;
   * факт зависит от баз и льгот).
   */
  ipFixedMonthlyIllustrative: 21_675,

  /** ТОО: КПН (базовая ставка) */
  tooCitRate: 0.2,
  /** ТОО: социальный налог с ФОТ (с 2026 — ориентир 6%) */
  tooSocialTaxOnPayrollRate: 0.06,
} as const;

export type KzPayrollInput = {
  grossMonthly: number;
  /** Базовый вычет 30 МРП (заявление у налогового агента) */
  applyStandardDeduction: boolean;
};

export type KzPayrollResult = {
  grossMonthly: number;
  opv: number;
  vosms: number;
  standardDeduction: number;
  taxableMonthly: number;
  ipnMonthly: number;
  netMonthly: number;
  /** Годовой налогооблагаемый (для отображения прогрессии) */
  annualTaxable: number;
  /** Годовой ИПН (оценка при стабильном месячном доходе) */
  annualIpn: number;
};

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

/** База ОПВ: не выше 50 МЗП */
export function kzOpvBase(gross: number): number {
  const cap = KZ_FINANCE_2026.mzp * KZ_FINANCE_2026.opvCapMzp;
  return Math.min(Math.max(gross, 0), cap);
}

/** База взносов работника на ОСМС */
export function kzVosmsBase(gross: number): number {
  const cap = KZ_FINANCE_2026.mzp * KZ_FINANCE_2026.vosmsCapMzp;
  return Math.min(Math.max(gross, 0), cap);
}

export function kzOpv(gross: number): number {
  return roundMoney(kzOpvBase(gross) * KZ_FINANCE_2026.opvRate);
}

export function kzVosms(gross: number): number {
  return roundMoney(kzVosmsBase(gross) * KZ_FINANCE_2026.vosmsRate);
}

/**
 * Прогрессивный ИПН по годовому налогооблагаемому доходу (сумма за 12 мес.).
 */
export function kzProgressiveIpnFromAnnual(annualTaxable: number): number {
  if (annualTaxable <= 0) return 0;
  const bracket = KZ_FINANCE_2026.mrp * KZ_FINANCE_2026.ipnBracketMrp;
  if (annualTaxable <= bracket) {
    return roundMoney(annualTaxable * KZ_FINANCE_2026.ipnRateLow);
  }
  return roundMoney(
    bracket * KZ_FINANCE_2026.ipnRateLow +
      (annualTaxable - bracket) * KZ_FINANCE_2026.ipnRateHigh,
  );
}

export function computeKzPayrollMonthly(input: KzPayrollInput): KzPayrollResult {
  const g = Math.max(0, input.grossMonthly);
  const opv = kzOpv(g);
  const vosms = kzVosms(g);
  const std =
    input.applyStandardDeduction
      ? KZ_FINANCE_2026.mrp * KZ_FINANCE_2026.standardDeductionMrp
      : 0;
  const taxableMonthly = Math.max(0, g - opv - vosms - std);
  const annualTaxable = taxableMonthly * 12;
  const annualIpn = kzProgressiveIpnFromAnnual(annualTaxable);
  const ipnMonthly = roundMoney(annualIpn / 12);
  const netMonthly = roundMoney(g - opv - vosms - ipnMonthly);

  return {
    grossMonthly: g,
    opv,
    vosms,
    standardDeduction: std,
    taxableMonthly,
    ipnMonthly,
    netMonthly,
    annualTaxable,
    annualIpn,
  };
}

/**
 * Подбор «грязной» зарплаты по желаемой «чистой» (монотонная зависимость).
 */
export function estimateGrossForTargetNet(
  targetNet: number,
  applyStandardDeduction: boolean,
): number {
  const want = Math.max(0, targetNet);
  if (want === 0) return 0;
  let lo = want;
  let hi = want * 2.8;
  let guard = 0;
  while (
    computeKzPayrollMonthly({ grossMonthly: hi, applyStandardDeduction })
      .netMonthly < want &&
    guard < 40
  ) {
    hi *= 1.25;
    guard++;
  }
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const net = computeKzPayrollMonthly({
      grossMonthly: mid,
      applyStandardDeduction,
    }).netMonthly;
    if (net < want) lo = mid;
    else hi = mid;
  }
  return roundMoney((lo + hi) / 2);
}

/** Аннуитетный платёж (равные части). */
export function annuityPayment(
  principal: number,
  annualRatePercent: number,
  months: number,
): number {
  const n = Math.max(1, Math.floor(months));
  const r = annualRatePercent / 100 / 12;
  if (r === 0) return principal / n;
  const pow = (1 + r) ** n;
  return (principal * r * pow) / (pow - 1);
}

/** Дифференцированный график: сумма процентов и тела за весь срок. */
export function differentiatedSchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
): { payments: number[]; total: number; firstPayment: number; lastPayment: number } {
  const n = Math.max(1, Math.floor(months));
  const r = annualRatePercent / 100 / 12;
  const principalPart = principal / n;
  const payments: number[] = [];
  let remaining = principal;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const interest = remaining * r;
    const pay = principalPart + interest;
    payments.push(pay);
    total += pay;
    remaining -= principalPart;
  }
  return {
    payments,
    total,
    firstPayment: payments[0] ?? 0,
    lastPayment: payments[n - 1] ?? 0,
  };
}

/** Наращение по вкладу с ежемесячной капитализацией. */
export function depositCompoundMonthly(
  principal: number,
  annualRatePercent: number,
  months: number,
): { amount: number; interest: number } {
  const n = Math.max(0, Math.floor(months));
  const r = annualRatePercent / 100 / 12;
  const amount = principal * (1 + r) ** n;
  return {
    amount: roundMoney(amount),
    interest: roundMoney(amount - principal),
  };
}

// --- Самозанятые (СНР), ИП (РНП), ТОО (оценочные модели) ---

export type KzSelfEmployedPeriod = "month" | "year";

/** standard — 4% (ОПВ+ОПВР+ОСМС+соц.); reduced — 3% без ОПВР (типичная модель льготы) */
export type KzSelfEmployedRegime = "standard" | "reduced";

export type KzSelfEmployedResult = {
  period: KzSelfEmployedPeriod;
  regime: KzSelfEmployedRegime;
  /** Доход после применения лимита по МРП */
  taxableBase: number;
  effectiveRate: number;
  /** Единый платёж за период */
  combinedTax: number;
  /** Среднемесячный платёж (если период — год) */
  combinedTaxMonthlyEquiv: number;
  opv: number;
  opvr: number;
  osms: number;
  social: number;
  capMrp: number;
};

/**
 * СНР: единый платёж с базы (доход не выше лимита в МРП за период).
 */
export function computeKzSelfEmployed(
  income: number,
  period: KzSelfEmployedPeriod,
  regime: KzSelfEmployedRegime = "standard",
): KzSelfEmployedResult {
  const mrp = KZ_FINANCE_2026.mrp;
  const capMrp =
    period === "month"
      ? KZ_FINANCE_2026.selfEmployedCapMonthlyMrp
      : KZ_FINANCE_2026.selfEmployedCapYearlyMrp;
  const capAmount = mrp * capMrp;
  const taxableBase = roundMoney(Math.min(Math.max(income, 0), capAmount));
  const k = KZ_FINANCE_2026;
  const isStd = regime === "standard";
  const effectiveRate = isStd
    ? k.selfEmployedCombinedRate
    : k.selfEmployedCombinedRateReduced;
  const combinedTax = roundMoney(taxableBase * effectiveRate);
  const months = period === "year" ? 12 : 1;
  const combinedTaxMonthlyEquiv = roundMoney(combinedTax / months);

  let opv: number;
  let opvr: number;
  let osms: number;
  let social: number;

  if (isStd) {
    opv = roundMoney(taxableBase * k.selfEmployedShareOpv);
    opvr = roundMoney(taxableBase * k.selfEmployedShareOpvr);
    osms = roundMoney(taxableBase * k.selfEmployedShareOsms);
    social = roundMoney(taxableBase * k.selfEmployedShareSocial);
  } else {
    /* 3%: ОПВР 0; иллюстрация 1% + 1% + 1% (ОПВ, ОСМС, соц.) */
    opv = roundMoney(taxableBase * 0.01);
    opvr = 0;
    osms = roundMoney(taxableBase * 0.01);
    social = roundMoney(taxableBase * 0.01);
  }

  return {
    period,
    regime,
    taxableBase,
    effectiveRate,
    combinedTax,
    combinedTaxMonthlyEquiv,
    opv,
    opvr,
    osms,
    social,
    capMrp,
  };
}

export type KzIpSimplifiedResult = {
  revenue: number;
  rate: number;
  rnpTax: number;
  includeFixed: boolean;
  fixedMonthly: number;
  totalMonthly: number;
};

/** ИП на РНП: % с выручки + опционально иллюстративный блок фикс. взносов */
export function computeKzIpSimplified(
  monthlyRevenue: number,
  rateFraction: number,
  includeFixedIllustrative: boolean,
): KzIpSimplifiedResult {
  const revenue = Math.max(0, monthlyRevenue);
  const rnpTax = roundMoney(revenue * rateFraction);
  const fixedMonthly = KZ_FINANCE_2026.ipFixedMonthlyIllustrative;
  const totalMonthly = roundMoney(
    rnpTax + (includeFixedIllustrative ? fixedMonthly : 0),
  );
  return {
    revenue,
    rate: rateFraction,
    rnpTax,
    includeFixed: includeFixedIllustrative,
    fixedMonthly: includeFixedIllustrative ? fixedMonthly : 0,
    totalMonthly,
  };
}

export type KzTooResult = {
  profitBeforeCit: number;
  payrollFund: number;
  cit: number;
  socialTax: number;
  total: number;
};

/** ТОО: КПН с прибыли, соцналог с ФОТ (упрощённо) */
export function computeKzToo(
  monthlyProfitBeforeCit: number,
  monthlyPayrollForSocialTax: number,
  citRateFraction: number = KZ_FINANCE_2026.tooCitRate,
  socialTaxRateFraction: number = KZ_FINANCE_2026.tooSocialTaxOnPayrollRate,
): KzTooResult {
  const profit = Math.max(0, monthlyProfitBeforeCit);
  const fot = Math.max(0, monthlyPayrollForSocialTax);
  const cit = roundMoney(profit * Math.max(0, citRateFraction));
  const socialTax = roundMoney(
    fot * Math.max(0, socialTaxRateFraction),
  );
  return {
    profitBeforeCit: profit,
    payrollFund: fot,
    cit,
    socialTax,
    total: roundMoney(cit + socialTax),
  };
}
