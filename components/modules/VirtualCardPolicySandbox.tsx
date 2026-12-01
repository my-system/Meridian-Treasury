'use client';

import React, { useRef, useState } from 'react';
import { Lock, Unlock, ShieldAlert, CheckCircle2, Cpu } from 'lucide-react';
import {
  CardPolicyRule,
  CurrencyRoutingMode,
  DEFAULT_CARD_POLICY,
  DEFAULT_WALLET_BALANCES_USD_CENTS,
  MccPolicyGroup,
  PolicyEvalResult,
  SAMPLE_CARD_TRANSACTIONS,
  SimulatedCardTx,
  evaluateCardAuthorization,
} from '@/lib/finance/card-policy-engine';
import { Locale } from '@/lib/i18n/dictionaries';

interface AuditEntry {
  timestamp: string;
  tx: SimulatedCardTx;
  evalRes: PolicyEvalResult;
}

export function VirtualCardPolicySandbox({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const isId = locale === 'id';
  const [policy, setPolicy] = useState<CardPolicyRule>(DEFAULT_CARD_POLICY);
  const [logs, setLogs] = useState<AuditEntry[]>(() => {
    const initialEval = evaluateCardAuthorization(
      DEFAULT_CARD_POLICY,
      SAMPLE_CARD_TRANSACTIONS[0],
      DEFAULT_WALLET_BALANCES_USD_CENTS
    );
    return [{ timestamp: '14:02:11 UTC', tx: SAMPLE_CARD_TRANSACTIONS[0], evalRes: initialEval }];
  });

  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18; // +/- 9 deg max
    const rx = (0.5 - py) * 18;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare-x', '50%');
    el.style.setProperty('--glare-y', '30%');
  };

  const runSimulation = (tx: SimulatedCardTx) => {
    const res = evaluateCardAuthorization(policy, tx, DEFAULT_WALLET_BALANCES_USD_CENTS);
    const now = new Date();
    const ts = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}:${String(now.getUTCSeconds()).padStart(2, '0')} UTC`;
    setLogs((prev) => [{ timestamp: ts, tx, evalRes: res }, ...prev].slice(0, 6));
  };

  const utilizationPct = Math.min(
    100,
    Math.round((policy.spentThisMonthUsdCents / policy.monthlyLimitUsdCents) * 100)
  );

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#090B0E] text-[#F8FAFC]">
      <div className={compact ? 'space-y-6 p-5' : 'grid gap-8 p-6 lg:grid-cols-12 lg:p-8'}>
        {/* Left: 3D GPU Card Stage + Policy Controls */}
        <div className={compact ? 'space-y-5' : 'space-y-6 lg:col-span-6'}>
          <div className="card-3d-stage mx-auto max-w-[390px]">
            <div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className={`card-3d-surface relative aspect-[1.586/1] w-full rounded-[14px] border border-white/15 p-6 shadow-2xl ${
                policy.isFrozen ? 'grayscale opacity-75' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display text-[14px] font-semibold tracking-tight text-[#F8FAFC]">
                    Meridian Treasury
                  </p>
                  <p className="mt-0.5 font-ledger text-[10px] uppercase tracking-widest text-[#A6B5C9]">
                    {policy.currencyRouting === 'SMART_FX' ? 'MULTI-CURRENCY SMART FX' : 'USD LOCKED WALLET'}
                  </p>
                </div>
                <Cpu className="h-6 w-6 text-[#CBD5E1]/70" aria-hidden="true" />
              </div>

              {policy.isFrozen && (
                <div className="absolute inset-0 flex items-center justify-center rounded-[14px] bg-[#090B0E]/65 backdrop-blur-[2px]">
                  <span className="rounded-[6px] border border-[#FDBA74]/60 bg-[#090B0E] px-3.5 py-1.5 font-ledger text-[13px] font-bold tracking-widest text-[#FDBA74]">
                    CARD FROZEN
                  </span>
                </div>
              )}

              <div className="mt-10">
                <p className="font-ledger text-[17px] tracking-[0.2em] text-[#F8FAFC]">
                  4892 •••• •••• 7419
                </p>
              </div>

              <div className="mt-6 flex items-end justify-between text-[11px]">
                <div>
                  <p className="text-[10px] uppercase text-[#A6B5C9]">
                    {isId ? 'Pemegang Kartu' : 'Cardholder'}
                  </p>
                  <p className="font-ledger font-medium text-[#F8FAFC]">CLOUD INFRASTRUCTURE OPS</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase text-[#A6B5C9]">
                    {isId ? 'Limit Bulanan' : 'Monthly Cap'}
                  </p>
                  <p className="font-ledger font-semibold text-[#34D399]">
                    ${(policy.monthlyLimitUsdCents / 100).toLocaleString('en-US')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Policy Rule Switches */}
          <div className="space-y-4 rounded-[8px] border border-white/12 bg-[#111622] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#F8FAFC]">
                {isId ? 'Aturan Kebijakan Kartu Real-Time' : 'Live Card Policy Controls'}
              </span>
              <button
                type="button"
                onClick={() => setPolicy((p) => ({ ...p, isFrozen: !p.isFrozen }))}
                className={`inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-semibold transition-colors ${
                  policy.isFrozen
                    ? 'border-[#FDBA74] bg-[#FDBA74]/15 text-[#FDBA74]'
                    : 'border-white/20 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                }`}
              >
                {policy.isFrozen ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isId ? 'Aktifkan Kartu' : 'Unfreeze Card'}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isId ? 'Auto-Freeze' : 'Auto-Freeze'}</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[12px] text-[#CBD5E1]">
                <label htmlFor="card-monthly-limit">
                  {isId ? 'Limit Bulanan' : 'Monthly Limit'} ({utilizationPct}% {isId ? 'terpakai' : 'used'})
                </label>
                <span className="font-ledger font-semibold text-[#F8FAFC]">
                  ${(policy.spentThisMonthUsdCents / 100).toLocaleString('en-US')} / $
                  {(policy.monthlyLimitUsdCents / 100).toLocaleString('en-US')}
                </span>
              </div>
              <input
                id="card-monthly-limit"
                type="range"
                min={500_000}
                max={10_000_000}
                step={500_000}
                value={policy.monthlyLimitUsdCents}
                onChange={(e) =>
                  setPolicy((p) => ({ ...p, monthlyLimitUsdCents: Number(e.target.value) }))
                }
                className="ledger-range-dark w-full"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="card-mcc-policy" className="mb-1 block text-[12px] text-[#CBD5E1]">
                  {isId ? 'Daftar Putih MCC' : 'MCC Whitelist'}
                </label>
                <select
                  id="card-mcc-policy"
                  value={policy.mccLock}
                  onChange={(e) =>
                    setPolicy((p) => ({ ...p, mccLock: e.target.value as MccPolicyGroup }))
                  }
                  className="h-[38px] w-full rounded-[6px] border border-white/15 bg-[#090B0E] px-2.5 font-ledger text-[12px] text-[#F8FAFC]"
                >
                  <option value="CLOUD_SAAS_ONLY">CLOUD_SAAS_ONLY</option>
                  <option value="TRAVEL_AND_ADS">TRAVEL_AND_ADS</option>
                  <option value="ALL_APPROVED">ALL_APPROVED</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-[12px] text-[#CBD5E1]">
                  {isId ? 'Routing Mata Uang' : 'Currency Routing'}
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-[6px] bg-[#090B0E] p-1 border border-white/10">
                  {(['SMART_FX', 'LOCKED_USD'] as CurrencyRoutingMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPolicy((p) => ({ ...p, currencyRouting: mode }))}
                      className={`h-[30px] rounded-[4px] font-ledger text-[11px] font-semibold transition-colors ${
                        policy.currencyRouting === mode
                          ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                          : 'text-[#A6B5C9] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Simulated Charge Triggers + Live Authorization Log */}
        <div className={compact ? 'space-y-4' : 'flex flex-col justify-between space-y-5 lg:col-span-6'}>
          <div>
            <p className="text-[13px] font-semibold text-[#F8FAFC]">
              {isId ? 'Uji Otorisasi Transaksi (Klik untuk Simulasi)' : 'Trigger Simulated Card Swipes'}
            </p>
            <p className="mt-1 text-[12px] text-[#A6B5C9]">
              {isId
                ? 'Pipeline deterministik 5 aturan mengevaluasi setiap transaksi sebelum otorisasi.'
                : 'Deterministic 5-rule pipeline evaluates Freeze -> Currency -> MCC -> Single Cap -> Monthly Cap.'}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_CARD_TRANSACTIONS.slice(0, compact ? 4 : 6).map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => runSimulation(tx)}
                  className="flex flex-col items-start rounded-[8px] border border-white/12 bg-[#111622] px-3.5 py-2.5 text-left transition-colors hover:border-[#34D399]/60"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-[#F8FAFC]">{tx.merchant}</span>
                    <span className="font-ledger text-[12px] font-semibold text-[#34D399] shrink-0">
                      {tx.currency} {tx.amountMajor.toLocaleString('en-US')}
                    </span>
                  </div>
                  <span className="mt-0.5 font-ledger text-[11px] text-[#A6B5C9]">
                    MCC {tx.mcc} · {tx.categoryLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Authorization Decision Feed */}
          <div className="rounded-[8px] border border-white/12 bg-[#111622] p-4">
            <p className="mb-3 font-ledger text-[11px] font-semibold uppercase tracking-wider text-[#A6B5C9]">
              {isId ? 'Log Evaluasi Kebijakan Real-Time' : 'Authorization Decision Ledger'}
            </p>
            <div className="space-y-2.5" data-testid="card-auth-logs">
              {logs.map((entry, idx) => {
                const ok = entry.evalRes.decision === 'APPROVED';
                return (
                  <div
                    key={`${entry.tx.id}-${idx}`}
                    className="rounded-[6px] border border-white/10 bg-[#090B0E] p-3 text-[12px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-ledger font-semibold">
                        {ok ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5 text-[#FDBA74]" aria-hidden="true" />
                        )}
                        <span className={ok ? 'text-[#34D399]' : 'text-[#FDBA74]'}>
                          {entry.evalRes.decision} ({entry.evalRes.ruleId})
                        </span>
                      </span>
                      <span className="font-ledger text-[11px] text-[#A6B5C9]">
                        {entry.evalRes.fxFeeBps} bps FX · {entry.evalRes.simulatedLatencyMs}ms
                      </span>
                    </div>
                    <p className="mt-1 text-[#CBD5E1]">{entry.evalRes.reason}</p>
                    <p className="mt-1 font-ledger text-[10px] text-[#A6B5C9]">
                      {entry.evalRes.trace.join(' → ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
