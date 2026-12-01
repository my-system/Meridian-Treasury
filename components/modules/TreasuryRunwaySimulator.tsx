'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  buildMonotoneSvgPath,
  computeHeckbertTicks,
  simulateTreasuryRunway,
} from '@/lib/finance/treasury-engine';
import { Locale } from '@/lib/i18n/dictionaries';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

interface TreasuryRunwaySimulatorProps {
  locale: Locale;
  defaultCashUsd?: number;
  defaultBurnUsd?: number;
  compact?: boolean;
}

function formatUsdCompact(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${Math.round(n)}`;
}

function formatUsdExact(n: number): string {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function TreasuryRunwaySimulator({
  locale,
  defaultCashUsd = 5_000_000,
  defaultBurnUsd = 180_000,
  compact = false,
}: TreasuryRunwaySimulatorProps) {
  const router = useRouter();
  const { updatePrefill } = useTreasurySession();
  const isId = locale === 'id';

  const [cashUsd, setCashUsd] = useState<number>(defaultCashUsd);
  const [burnUsd, setBurnUsd] = useState<number>(defaultBurnUsd);
  const [horizon, setHorizon] = useState<12 | 24 | 36>(24);
  const [usdShare, setUsdShare] = useState<number>(60);
  const [sgdShare, setSgdShare] = useState<number>(25);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const eurShare = Math.max(0, 100 - usdShare - sgdShare);

  const result = useMemo(
    () =>
      simulateTreasuryRunway({
        initialCashUsd: cashUsd,
        weights: { USD: usdShare / 100, SGD: sgdShare / 100, EUR: eurShare / 100 },
        monthlyBurnUsd: burnUsd,
        horizonMonths: horizon,
      }),
    [cashUsd, usdShare, sgdShare, eurShare, burnUsd, horizon]
  );

  // Pure SVG geometry (zero external chart libs, Fritsch-Carlson monotone splines)
  const svgW = 640;
  const svgH = compact ? 210 : 280;
  const pad = { top: 18, right: 20, bottom: 32, left: 64 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const { ticks, yMax, treasuryPath, legacyPath, areaPath, points } = useMemo(() => {
    const maxVal = Math.max(
      cashUsd,
      ...result.series.map((p) => Math.max(p.treasuryBalance, p.legacyBalance))
    );
    const niceTicks = computeHeckbertTicks(0, maxVal, 5);
    const ceiling = niceTicks[niceTicks.length - 1] || maxVal || 1;

    const toX = (m: number) => pad.left + (m / horizon) * plotW;
    const toY = (v: number) => pad.top + plotH - (v / ceiling) * plotH;

    const trPts = result.series.map((p) => ({ x: toX(p.month), y: toY(p.treasuryBalance) }));
    const legPts = result.series.map((p) => ({ x: toX(p.month), y: toY(p.legacyBalance) }));

    const trD = buildMonotoneSvgPath(trPts);
    const legD = buildMonotoneSvgPath(legPts);
    const last = trPts[trPts.length - 1];
    const first = trPts[0];
    const areaD = `${trD} L ${last.x.toFixed(2)} ${(pad.top + plotH).toFixed(2)} L ${first.x.toFixed(2)} ${(pad.top + plotH).toFixed(2)} Z`;

    return {
      ticks: niceTicks,
      yMax: ceiling,
      treasuryPath: trD,
      legacyPath: legD,
      areaPath: areaD,
      points: result.series.map((p, i) => ({ ...p, x: trPts[i].x, yTr: trPts[i].y, yLeg: legPts[i].y })),
    };
  }, [cashUsd, result.series, horizon, plotW, plotH, pad.left, pad.top]);

  const activePoint = hoveredMonth !== null ? points[hoveredMonth] : points[points.length - 1];

  const handleLockProfile = () => {
    updatePrefill({
      idleCashUsd: cashUsd,
      activeCurrencies: ['USD', 'SGD', 'EUR'],
      recommendedPlan: cashUsd >= 5_000_000 ? 'enterprise' : 'scale',
      sourceProduct: 'treasury-yield',
    });
    router.push(`/${locale}/onboarding?tier=treasury&cash=${cashUsd}`);
  };

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
      <div className={compact ? 'space-y-5 p-5' : 'grid gap-8 p-6 lg:grid-cols-12'}>
        {/* Controls Column */}
        <div className={compact ? 'space-y-4' : 'space-y-5 lg:col-span-4'}>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[13px]">
              <label htmlFor={compact ? 'tr-cash-c' : 'tr-cash-f'} className="font-medium text-[#3F4756]">
                {isId ? 'Kas Menganggur' : 'Idle Cash Reserves'}
              </label>
              <span className="font-ledger font-bold text-[#0B0F17]">{formatUsdCompact(cashUsd)}</span>
            </div>
            <input
              id={compact ? 'tr-cash-c' : 'tr-cash-f'}
              type="range"
              min={100_000}
              max={25_000_000}
              step={100_000}
              value={cashUsd}
              onChange={(e) => setCashUsd(Number(e.target.value))}
              className="ledger-range w-full"
            />
            <div className="mt-1 flex justify-between font-ledger text-[11px] text-[#5A6475]">
              <span>$100K</span>
              <span>$5M</span>
              <span>$25M</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[13px]">
              <label htmlFor={compact ? 'tr-burn-c' : 'tr-burn-f'} className="font-medium text-[#3F4756]">
                {isId ? 'Net Burn Bulanan' : 'Monthly Net Burn'}
              </label>
              <span className="font-ledger font-bold text-[#0B0F17]">{formatUsdCompact(burnUsd)}/mo</span>
            </div>
            <input
              id={compact ? 'tr-burn-c' : 'tr-burn-f'}
              type="range"
              min={0}
              max={1_000_000}
              step={10_000}
              value={burnUsd}
              onChange={(e) => setBurnUsd(Number(e.target.value))}
              className="ledger-range w-full"
            />
            <div className="mt-1 flex justify-between font-ledger text-[11px] text-[#5A6475]">
              <span>$0</span>
              <span>$250K</span>
              <span>$1M/mo</span>
            </div>
          </div>

          {!compact && (
            <div className="space-y-3 rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#0B0F17]">
                <span>{isId ? 'Alokasi Mata Uang MMF' : 'Currency MMF Weights'}</span>
                <span className="font-ledger text-[#047857]">
                  {(result.netApy * 100).toFixed(2)}% {isId ? 'Bersih' : 'Net APY'}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-[12px] text-[#3F4756]">
                  <span>USD U.S. Treasury MMF (4.20% gross)</span>
                  <span className="font-ledger font-semibold">{usdShare}%</span>
                </div>
                <input
                  aria-label="USD allocation percent"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={usdShare}
                  onChange={(e) => {
                    const nextUsd = Number(e.target.value);
                    setUsdShare(nextUsd);
                    if (nextUsd + sgdShare > 100) setSgdShare(100 - nextUsd);
                  }}
                  className="ledger-range mt-1 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[12px] text-[#3F4756]">
                  <span>SGD Liquidity MMF (2.15% gross)</span>
                  <span className="font-ledger font-semibold">{sgdShare}%</span>
                </div>
                <input
                  aria-label="SGD allocation percent"
                  type="range"
                  min={0}
                  max={100 - usdShare}
                  step={5}
                  value={sgdShare}
                  onChange={(e) => setSgdShare(Number(e.target.value))}
                  className="ledger-range mt-1 w-full"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2 text-[12px] text-[#3F4756]">
                <span>EUR Sovereign MMF (2.65% gross)</span>
                <span className="font-ledger font-semibold">{eurShare}%</span>
              </div>
              <p className="font-ledger text-[11px] text-[#5A6475]">
                {isId ? 'Biaya manajemen:' : 'Advisory tier fee:'} {result.mgmtFeeBps} bps/yr
              </p>
            </div>
          )}

          {/* Horizon Selector */}
          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-[#3F4756]">
              {isId ? 'Horizon Proyeksi' : 'Projection Horizon'}
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
              {([12, 24, 36] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizon(h)}
                  className={`h-[34px] rounded-[4px] font-ledger text-[12px] font-medium transition-colors ${
                    horizon === h
                      ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                      : 'text-[#5A6475] hover:text-[#0B0F17]'
                  }`}
                >
                  {h} {isId ? 'Bln' : 'Mo'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visualization & KPI Column */}
        <div className={compact ? 'space-y-4' : 'flex flex-col justify-between space-y-5 lg:col-span-8 lg:border-l lg:border-[#E2E8F0] lg:pl-8'}>
          {/* 3 KPI Header Cells */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[8px] border border-[#E2E8F0] bg-[#ECFDF5] p-3.5">
              <p className="text-[11px] font-semibold text-[#065F46]">
                {isId ? `Kas Tambahan (${horizon} Bln)` : `Incremental Cash (${horizon} Mo)`}
              </p>
              <p
                data-testid="treasury-incremental-cash"
                className="mt-1 font-ledger text-[20px] font-bold text-[#065F46]"
              >
                +{formatUsdExact(result.incrementalCashUsd)}
              </p>
              <p className="mt-0.5 font-ledger text-[11px] text-[#047857]">
                vs. 0.05% {isId ? 'giro lama' : 'legacy checking'}
              </p>
            </div>

            <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
              <p className="text-[11px] font-semibold text-[#5A6475]">
                {isId ? 'Imbal Hasil Bersih' : 'Blended Net APY'}
              </p>
              <p className="mt-1 font-ledger text-[20px] font-bold text-[#0B0F17]">
                {(result.netApy * 100).toFixed(2)}%
              </p>
              <p className="mt-0.5 font-ledger text-[11px] text-[#5A6475]">
                {(result.blendedGrossApy * 100).toFixed(2)}% gross − {result.mgmtFeeBps} bps
              </p>
            </div>

            <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
              <p className="text-[11px] font-semibold text-[#5A6475]">
                {isId ? 'Perpanjangan Runway' : 'Runway Extension'}
              </p>
              <p
                data-testid="treasury-runway-ext"
                className="mt-1 font-ledger text-[20px] font-bold text-[#005EA2]"
              >
                {result.runwayExtensionDays === 'INFINITE'
                  ? isId
                    ? 'Mandiri (∞)'
                    : 'Self-Sustaining'
                  : `+${result.runwayExtensionDays} ${isId ? 'Hari' : 'Days'}`}
              </p>
              <p className="mt-0.5 font-ledger text-[11px] text-[#5A6475]">
                {result.runwayTreasuryMonths === 'INFINITE'
                  ? isId
                    ? 'Yield menutupi burn bulanan'
                    : 'Yield covers monthly burn'
                  : `${result.runwayTreasuryMonths}m vs ${result.runwayLegacyMonths}m`}
              </p>
            </div>
          </div>

          {/* Pure Inline SVG Monotone Cubic Chart */}
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0B0F17]">
                  <span className="h-[2px] w-4 bg-[#047857]" aria-hidden="true" />
                  Meridian Treasury ({(result.netApy * 100).toFixed(2)}%)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#5A6475]">
                  <span className="h-[2px] w-4 border-t border-dashed border-[#64748B]" aria-hidden="true" />
                  {isId ? 'Giro Bank (0,05%)' : 'Legacy Checking (0.05%)'}
                </span>
              </div>
              {activePoint && (
                <span className="font-ledger text-[11px] text-[#3F4756]">
                  M{activePoint.month}:{' '}
                  <strong className="text-[#047857]">{formatUsdExact(activePoint.treasuryBalance)}</strong>{' '}
                  (▲ +{formatUsdExact(activePoint.cumulativeAlpha)})
                </span>
              )}
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label={
                isId
                  ? 'Grafik perbandingan saldo Treasuri terhadap giro bank'
                  : 'Treasury portfolio balance versus legacy checking trajectory chart'
              }
              className="h-auto w-full select-none"
              onMouseLeave={() => setHoveredMonth(null)}
            >
              <defs>
                <linearGradient id="meridianYieldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#047857" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#047857" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Heckbert Gridlines */}
              {ticks.map((t) => {
                const y = pad.top + plotH - (t / yMax) * plotH;
                return (
                  <g key={t}>
                    <line
                      x1={pad.left}
                      y1={y}
                      x2={svgW - pad.right}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#5A6475"
                      fontSize="11"
                      fontFamily="var(--font-ibm-plex-mono), monospace"
                    >
                      {formatUsdCompact(t)}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Labels */}
              {points
                .filter((p) => p.month === 0 || p.month === horizon || p.month % 6 === 0)
                .map((p) => (
                  <text
                    key={p.month}
                    x={p.x}
                    y={svgH - 8}
                    textAnchor="middle"
                    fill="#5A6475"
                    fontSize="11"
                    fontFamily="var(--font-ibm-plex-mono), monospace"
                  >
                    M{p.month}
                  </text>
                ))}

              {/* Area + Curves */}
              <path d={areaPath} fill="url(#meridianYieldFill)" />
              <path
                d={legacyPath}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path d={treasuryPath} fill="none" stroke="#047857" strokeWidth="2.25" />

              {/* Hover Crosshair */}
              {activePoint && (
                <g>
                  <line
                    x1={activePoint.x}
                    y1={pad.top}
                    x2={activePoint.x}
                    y2={pad.top + plotH}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle cx={activePoint.x} cy={activePoint.yTr} r="4.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx={activePoint.x} cy={activePoint.yLeg} r="3.5" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.5" />
                </g>
              )}

              {/* Invisible interactive vertical slices for smooth hover */}
              {points.map((p) => {
                const sliceW = plotW / horizon;
                return (
                  <rect
                    key={p.month}
                    x={Math.max(pad.left, p.x - sliceW / 2)}
                    y={pad.top}
                    width={sliceW}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredMonth(p.month)}
                  />
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md text-[11px] leading-snug text-[#5A6475]">
              {isId
                ? 'Imbal hasil indikatif per Nov 2026 bersifat variabel, bukan simpanan bank/FDIC/SDIC/LPS, dan mengandung risiko pasar.'
                : 'Indicative yields as of Nov 2026 are variable, not guaranteed, and money market funds are non-deposit securities.'}
            </p>
            <button
              type="button"
              onClick={handleLockProfile}
              className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
            >
              <span>{isId ? 'Kunci Profil & Buka Akun' : 'Lock Profile & Open Account'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
