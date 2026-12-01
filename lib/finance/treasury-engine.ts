// lib/finance/treasury-engine.ts — Compound Yield, Analytical Runway & Fritsch-Carlson SVG Path

export interface TreasuryInput {
  initialCashUsd: number;
  weights: { USD: number; SGD: number; EUR: number }; // Auto-normalized to 1.0
  monthlyBurnUsd: number;
  horizonMonths: 12 | 24 | 36;
}

export interface TreasuryPoint {
  month: number;
  treasuryBalance: number;
  legacyBalance: number;
  cumulativeAlpha: number;
}

export interface TreasurySimulationResult {
  blendedGrossApy: number;
  mgmtFeeBps: number;
  netApy: number;
  totalYieldTreasury: number;
  totalYieldLegacy: number;
  incrementalCashUsd: number;
  runwayTreasuryMonths: number | 'INFINITE';
  runwayLegacyMonths: number | 'INFINITE';
  runwayExtensionMonths: number | 'INFINITE';
  runwayExtensionDays: number | 'INFINITE';
  series: TreasuryPoint[];
}

// Late-Nov 2026 illustrative gross MMF benchmarks
export const GROSS_APYS = { USD: 0.042, SGD: 0.0215, EUR: 0.0265 } as const;
export const LEGACY_CHECKING_APY = 0.0005; // 0.05% commercial checking baseline

function analyticalRunway(b0: number, burn: number, rMonthly: number): number | 'INFINITE' {
  if (burn <= 0 || rMonthly * b0 >= burn) return 'INFINITE';
  if (rMonthly <= 0) return b0 / burn;
  return -Math.log(1 - (rMonthly * b0) / burn) / Math.log(1 + rMonthly);
}

export function simulateTreasuryRunway(input: TreasuryInput): TreasurySimulationResult {
  const wSum = input.weights.USD + input.weights.SGD + input.weights.EUR || 1;
  const wUsd = input.weights.USD / wSum;
  const wSgd = input.weights.SGD / wSum;
  const wEur = input.weights.EUR / wSum;

  const mgmtFeeBps = input.initialCashUsd >= 10_000_000 ? 15 : input.initialCashUsd >= 1_000_000 ? 25 : 35;
  const blendedGrossApy = wUsd * GROSS_APYS.USD + wSgd * GROSS_APYS.SGD + wEur * GROSS_APYS.EUR;
  const netApy = Math.max(0, blendedGrossApy - mgmtFeeBps / 10_000);

  const rTr = Math.pow(1 + netApy, 1 / 12) - 1;
  const rLeg = Math.pow(1 + LEGACY_CHECKING_APY, 1 / 12) - 1;

  let bTr = input.initialCashUsd;
  let bLeg = input.initialCashUsd;
  let totalYieldTreasury = 0;
  let totalYieldLegacy = 0;

  const series: TreasuryPoint[] = [{ month: 0, treasuryBalance: bTr, legacyBalance: bLeg, cumulativeAlpha: 0 }];

  for (let m = 1; m <= input.horizonMonths; m++) {
    const yTr = bTr > 0 ? bTr * rTr : 0;
    const yLeg = bLeg > 0 ? bLeg * rLeg : 0;
    totalYieldTreasury += yTr;
    totalYieldLegacy += yLeg;
    bTr = Math.max(0, bTr + yTr - input.monthlyBurnUsd);
    bLeg = Math.max(0, bLeg + yLeg - input.monthlyBurnUsd);
    series.push({
      month: m,
      treasuryBalance: Math.round(bTr * 100) / 100,
      legacyBalance: Math.round(bLeg * 100) / 100,
      cumulativeAlpha: Math.round((bTr - bLeg) * 100) / 100,
    });
  }

  const rwTr = analyticalRunway(input.initialCashUsd, input.monthlyBurnUsd, rTr);
  const rwLeg = analyticalRunway(input.initialCashUsd, input.monthlyBurnUsd, rLeg);
  const extMo = rwTr === 'INFINITE' || rwLeg === 'INFINITE' ? 'INFINITE' : Math.max(0, rwTr - rwLeg);

  return {
    blendedGrossApy,
    mgmtFeeBps,
    netApy,
    totalYieldTreasury: Math.round(totalYieldTreasury * 100) / 100,
    totalYieldLegacy: Math.round(totalYieldLegacy * 100) / 100,
    incrementalCashUsd: Math.round((totalYieldTreasury - totalYieldLegacy) * 100) / 100,
    runwayTreasuryMonths: rwTr === 'INFINITE' ? 'INFINITE' : Math.round(rwTr * 100) / 100,
    runwayLegacyMonths: rwLeg === 'INFINITE' ? 'INFINITE' : Math.round(rwLeg * 100) / 100,
    runwayExtensionMonths: extMo === 'INFINITE' ? 'INFINITE' : Math.round(extMo * 100) / 100,
    runwayExtensionDays: extMo === 'INFINITE' ? 'INFINITE' : Math.round(extMo * 30.4375),
    series,
  };
}

// Paul Heckbert Nice Numbers Algorithm for crisp financial Y-axis scaling
export function computeHeckbertTicks(minVal: number, maxVal: number, maxTicks = 6): number[] {
  const safeMax = maxVal <= minVal ? minVal + 1 : maxVal;
  const niceNum = (x: number, round: boolean): number => {
    const exp = Math.floor(Math.log10(x));
    const f = x / Math.pow(10, exp);
    const nf = round
      ? f < 1.5
        ? 1
        : f < 3
          ? 2
          : f < 7
            ? 5
            : 10
      : f <= 1
        ? 1
        : f <= 2
          ? 2
          : f <= 5
            ? 5
            : 10;
    return nf * Math.pow(10, exp);
  };
  const range = niceNum(safeMax - minVal, false);
  const step = niceNum(range / (maxTicks - 1), true);
  const gMin = Math.floor(minVal / step) * step;
  const gMax = Math.ceil(safeMax / step) * step;
  const ticks: number[] = [];
  for (let v = gMin; v <= gMax + step * 0.5; v += step) {
    ticks.push(Math.round(v * 1e6) / 1e6);
  }
  return ticks;
}

// Fritsch-Carlson Monotone Cubic Hermite -> SVG Cubic Bezier Path (Guaranteed 0 Overshoot)
export function buildMonotoneSvgPath(pts: ReadonlyArray<{ x: number; y: number }>): string {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;

  const h: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    h.push(dx);
    d.push(dx === 0 ? 0 : (pts[i + 1].y - pts[i].y) / dx);
  }

  const m = new Array<number>(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      if (a < 0 || b < 0) {
        m[i] = 0;
        m[i + 1] = 0;
      } else {
        const hypot = Math.hypot(a, b);
        if (hypot > 3) {
          const tau = 3 / hypot;
          m[i] = tau * a * d[i];
          m[i + 1] = tau * b * d[i];
        }
      }
    }
  }

  let path = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx3 = h[i] / 3;
    const cx1 = pts[i].x + dx3;
    const cy1 = pts[i].y + dx3 * m[i];
    const cx2 = pts[i + 1].x - dx3;
    const cy2 = pts[i + 1].y - dx3 * m[i + 1];
    path += ` C ${cx1.toFixed(2)} ${cy1.toFixed(2)}, ${cx2.toFixed(2)} ${cy2.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
  }
  return path;
}
