'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  DEMO_ENTITIES,
  EntityLedger,
  ExposureCcy,
  SPOT_VS_USD,
  computeMultiEntityStress,
  formatExposureAmount,
} from '@/lib/finance/fx-exposure-engine';
import { Locale } from '@/lib/i18n/dictionaries';

const BASE_CURRENCIES: readonly ExposureCcy[] = ['USD', 'SGD', 'EUR', 'IDR'] as const;
const SHOCK_PAIRS: readonly Exclude<ExposureCcy, 'USD'>[] = ['IDR', 'EUR', 'SGD'] as const;

export function MultiEntityExposureConsole({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const isId = locale === 'id';
  const [activeIds, setActiveIds] = useState<EntityLedger['id'][]>(['sg_hq', 'id_ops', 'us_del']);
  const [baseCurrency, setBaseCurrency] = useState<ExposureCcy>('USD');
  const [shockPair, setShockPair] = useState<Exclude<ExposureCcy, 'USD'>>('IDR');
  const [shockPercent, setShockPercent] = useState<number>(0);

  const toggleEntity = (id: EntityLedger['id']) => {
    setActiveIds((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const stress = useMemo(
    () => computeMultiEntityStress(activeIds, baseCurrency, shockPair, shockPercent),
    [activeIds, baseCurrency, shockPair, shockPercent]
  );

  const shockedRateDisplay = useMemo(() => {
    const spot = SPOT_VS_USD[shockPair];
    const shocked = spot * (1 + shockPercent / 100);
    return shockPair === 'IDR'
      ? Math.round(shocked).toLocaleString('en-US')
      : shocked.toFixed(4);
  }, [shockPair, shockPercent]);

  const isPositivePnl = stress.unrealizedFxPnlBase >= 0;

  return (
    <div className="rounded-[10px] border border-white/12 bg-[#090B0E] text-[#F8FAFC]">
      {/* Top Toolbar: Entities + Base Currency Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 px-5 py-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[12px] font-medium text-[#A6B5C9]">
            {isId ? 'Entitas Hukum:' : 'Entities:'}
          </span>
          {DEMO_ENTITIES.map((ent) => {
            const active = activeIds.includes(ent.id);
            return (
              <button
                key={ent.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleEntity(ent.id)}
                className={`h-[34px] rounded-[6px] border px-3 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#34D399]/60 bg-[#34D399]/12 text-[#F8FAFC]'
                    : 'border-white/12 bg-[#111622] text-[#A6B5C9] hover:text-[#F8FAFC]'
                }`}
              >
                {ent.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[#A6B5C9]">
            {isId ? 'Mata Uang Laporan:' : 'Reporting Base:'}
          </span>
          <div className="flex rounded-[6px] border border-white/12 bg-[#111622] p-0.5">
            {BASE_CURRENCIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBaseCurrency(c)}
                className={`h-[30px] rounded-[4px] px-2.5 font-ledger text-[12px] font-semibold transition-colors ${
                  baseCurrency === c
                    ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                    : 'text-[#A6B5C9] hover:text-[#F8FAFC]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={compact ? 'space-y-5 p-5' : 'grid gap-6 p-6 lg:grid-cols-12'}>
        {/* Left: Consolidated Liquidity + Currency Exposure Bars */}
        <div className={compact ? 'space-y-4' : 'space-y-5 lg:col-span-8'}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[8px] border border-white/12 bg-[#111622] p-4">
              <p className="text-[12px] text-[#A6B5C9]">
                {isId
                  ? `Likuiditas Terkonsolidasi (${baseCurrency})`
                  : `Consolidated Group Liquidity (${baseCurrency})`}
              </p>
              <p
                data-testid="exposure-total-balance"
                className="mt-1 font-ledger text-[24px] font-bold tracking-tight text-[#F8FAFC]"
              >
                {formatExposureAmount(stress.shockedTotalBase, baseCurrency)}
              </p>
              <p className="mt-1 font-ledger text-[11px] text-[#A6B5C9]">
                {isId ? 'Basis sebelum stres:' : 'Spot baseline:'}{' '}
                {formatExposureAmount(stress.unshockedTotalBase, baseCurrency)}
              </p>
            </div>

            <div className="rounded-[8px] border border-white/12 bg-[#111622] p-4">
              <p className="text-[12px] text-[#A6B5C9]">
                {isId ? 'Laba / Rugi Kurs Belum Terealisasi' : 'Unrealized FX Sensitivity P&L'}
              </p>
              <p
                data-testid="exposure-fx-pnl"
                className={`mt-1 font-ledger text-[24px] font-bold tracking-tight ${
                  shockPercent === 0
                    ? 'text-[#CBD5E1]'
                    : isPositivePnl
                      ? 'text-[#7DD3FC]'
                      : 'text-[#FDBA74]'
                }`}
              >
                {shockPercent === 0 ? '—' : isPositivePnl ? '▲ +' : '▼ '}
                {shockPercent === 0
                  ? formatExposureAmount(0, baseCurrency)
                  : formatExposureAmount(stress.unrealizedFxPnlBase, baseCurrency)}
              </p>
              <p className="mt-1 font-ledger text-[11px] text-[#A6B5C9]">
                {shockPercent === 0
                  ? isId
                    ? 'Geser slider guncangan FX untuk simulasi'
                    : 'Drag FX shock slider to model revaluation'
                  : `${isPositivePnl ? '+' : ''}${stress.pnlPercent.toFixed(2)}% vs. spot`}
              </p>
            </div>
          </div>

          {/* Currency Breakdown Bars */}
          <div className="space-y-3 rounded-[8px] border border-white/12 bg-[#111622] p-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#F8FAFC]">
                {isId ? 'Komposisi Eksposur per Mata Uang' : 'Currency Exposure Distribution'}
              </span>
              <span className="font-ledger text-[11px] text-[#A6B5C9]">
                {activeIds.length} / 3 {isId ? 'entitas aktif' : 'entities active'}
              </span>
            </div>
            <div className="space-y-3">
              {BASE_CURRENCIES.map((ccy) => {
                const entry = stress.byCurrencyBase[ccy];
                const share =
                  stress.shockedTotalBase > 0
                    ? Math.round((entry.shocked / stress.shockedTotalBase) * 1000) / 10
                    : 0;
                const pnlPos = entry.pnl >= 0;
                return (
                  <div key={ccy} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="font-ledger font-semibold text-[#F8FAFC]">
                        {ccy} <span className="font-normal text-[#A6B5C9]">({share.toFixed(1)}%)</span>
                      </span>
                      <div className="flex items-center gap-3 font-ledger">
                        <span className="text-[#CBD5E1]">
                          {formatExposureAmount(entry.shocked, baseCurrency)}
                        </span>
                        {Math.abs(entry.pnl) > 0.5 && (
                          <span className={pnlPos ? 'text-[#7DD3FC]' : 'text-[#FDBA74]'}>
                            {pnlPos ? '▲ +' : '▼ '}
                            {formatExposureAmount(entry.pnl, baseCurrency)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-[2px] bg-white/10">
                      <div
                        className="h-full rounded-[2px] bg-[#34D399] transition-all duration-150"
                        style={{ width: `${Math.min(100, share)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: FX Sensitivity Shock Slider */}
        <div className={compact ? 'space-y-4' : 'flex flex-col justify-between space-y-5 rounded-[8px] border border-white/12 bg-[#111622] p-5 lg:col-span-4'}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#F8FAFC]">
                {isId ? 'Simulator Guncangan FX' : 'FX Sensitivity Stress Test'}
              </span>
              {shockPercent !== 0 && (
                <button
                  type="button"
                  onClick={() => setShockPercent(0)}
                  className="inline-flex items-center gap-1 font-ledger text-[11px] text-[#7DD3FC] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] text-[#A6B5C9]">
                {isId ? 'Pasangan Kurs Terdampak' : 'Target FX Pair Shock'}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-[6px] border border-white/10 bg-[#090B0E] p-1">
                {SHOCK_PAIRS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setShockPair(p)}
                    className={`h-[32px] rounded-[4px] font-ledger text-[11px] font-semibold transition-colors ${
                      shockPair === p
                        ? 'bg-[#34D399] text-[#090B0E]'
                        : 'text-[#A6B5C9] hover:text-[#F8FAFC]'
                    }`}
                  >
                    USD/{p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <label htmlFor="fx-shock-slider" className="text-[#CBD5E1]">
                  USD/{shockPair} {isId ? 'Perubahan' : 'Shock'}
                </label>
                <span className="font-ledger font-bold text-[#34D399]">
                  {shockPercent > 0 ? `+${shockPercent}%` : `${shockPercent}%`} ({shockedRateDisplay})
                </span>
              </div>
              <input
                id="fx-shock-slider"
                type="range"
                min={-10}
                max={10}
                step={1}
                value={shockPercent}
                onChange={(e) => setShockPercent(Number(e.target.value))}
                className="ledger-range-dark w-full"
              />
              <div className="mt-1 flex justify-between font-ledger text-[11px] text-[#A6B5C9]">
                <span>-10%</span>
                <span>0% Spot</span>
                <span>+10%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {[-10, 0, 10].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setShockPercent(v)}
                  className="h-[32px] rounded-[6px] border border-white/12 bg-[#090B0E] font-ledger text-[11px] font-medium text-[#CBD5E1] hover:border-[#34D399]"
                >
                  {v > 0 ? `+${v}%` : `${v}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/12 pt-4">
            <p className="text-[11px] leading-relaxed text-[#A6B5C9]">
              {isId
                ? 'Data entitas ilustratif (SG Pte. Ltd., PT Indonesia Ops, US Delaware Inc.) untuk simulasi konsolidasi real-time.'
                : 'Illustrative subsidiary fixture demonstrating direct bank-of-record multi-entity reconciliation.'}
            </p>
            {!compact && (
              <Link
                href={`/${locale}/treasury`}
                className="inline-flex h-[40px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#34D399] px-4 text-[13px] font-semibold text-[#090B0E] transition-colors hover:bg-[#10B981]"
              >
                <span>
                  {isId ? 'Simulasikan Treasuri & Runway' : 'Simulate Full Treasury & Runway'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
