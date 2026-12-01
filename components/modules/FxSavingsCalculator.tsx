'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import {
  CURRENCIES,
  CURRENCY_META,
  CorridorType,
  CurrencyCode,
  TransferFreq,
  USD_MID_RATES_12,
  RATE_SCALE,
  calculateFxSavings,
  formatMinorCurrency,
  formatScaledRate,
  majorToMinor,
} from '@/lib/finance/fx-engine';
import { Locale } from '@/lib/i18n/dictionaries';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

interface FxSavingsCalculatorProps {
  locale: Locale;
  initialSendCcy?: CurrencyCode;
  initialRecvCcy?: CurrencyCode;
  initialAmount?: number;
  initialFrequency?: TransferFreq;
  compact?: boolean;
  onApplied?: () => void;
}

const PRESET_CORRIDORS: ReadonlyArray<{
  label: string;
  send: CurrencyCode;
  recv: CurrencyCode;
  amount: number;
  freq: TransferFreq;
  corridor: CorridorType;
}> = [
  { label: '$50K/mo USD → IDR', send: 'USD', recv: 'IDR', amount: 50000, freq: 'MONTHLY', corridor: 'LOCAL_RAIL' },
  { label: 'Rp 1B/mo IDR → USD', send: 'IDR', recv: 'USD', amount: 1000000000, freq: 'MONTHLY', corridor: 'LOCAL_RAIL' },
  { label: 'S$100K/mo SGD → USD', send: 'SGD', recv: 'USD', amount: 100000, freq: 'MONTHLY', corridor: 'LOCAL_RAIL' },
  { label: '€25K EUR → JPY', send: 'EUR', recv: 'JPY', amount: 25000, freq: 'ONE_OFF', corridor: 'SWIFT_OUR' },
];

export function FxSavingsCalculator({
  locale,
  initialSendCcy = 'USD',
  initialRecvCcy = 'IDR',
  initialAmount = 50000,
  initialFrequency = 'MONTHLY',
  compact = false,
  onApplied,
}: FxSavingsCalculatorProps) {
  const router = useRouter();
  const { updatePrefill } = useTreasurySession();

  const [sendCcy, setSendCcy] = useState<CurrencyCode>(initialSendCcy);
  const [recvCcy, setRecvCcy] = useState<CurrencyCode>(initialRecvCcy);
  const [amountInput, setAmountInput] = useState<string>(String(initialAmount));
  const [corridor, setCorridor] = useState<CorridorType>('LOCAL_RAIL');
  const [frequency, setFrequency] = useState<TransferFreq>(initialFrequency);

  const numericAmount = useMemo(() => {
    const cleaned = amountInput.replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 100_000_000_000) : 0;
  }, [amountInput]);

  const result = useMemo(() => {
    const minor = majorToMinor(numericAmount, sendCcy);
    return calculateFxSavings(sendCcy, recvCcy, minor, corridor, frequency);
  }, [sendCcy, recvCcy, numericAmount, corridor, frequency]);

  const handleSwap = () => {
    setSendCcy(recvCcy);
    setRecvCcy(sendCcy);
  };

  const handleSendChange = (next: CurrencyCode) => {
    if (next === recvCcy) {
      setRecvCcy(sendCcy);
    }
    setSendCcy(next);
  };

  const handleRecvChange = (next: CurrencyCode) => {
    if (next === sendCcy) {
      setSendCcy(recvCcy);
    }
    setRecvCcy(next);
  };

  const handleApplyToKyb = () => {
    const rateVsUsd = Number(USD_MID_RATES_12[sendCcy]) / Number(RATE_SCALE);
    const usdEquiv = Math.round(numericAmount / rateVsUsd);
    updatePrefill({
      monthlyFxVolumeUsd: frequency === 'MONTHLY' ? usdEquiv : Math.round(usdEquiv / 3),
      activeCurrencies: [sendCcy, recvCcy],
      sourceProduct: 'global-fx-transfers',
    });
    if (onApplied) onApplied();
    router.push(`/${locale}/onboarding?product=fx&send=${sendCcy}&recv=${recvCcy}`);
  };

  const isId = locale === 'id';

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
      {/* Quick Presets */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F7F8FA] px-5 py-3">
          <span className="text-[12px] font-medium text-[#5A6475]">
            {isId ? 'Skenario Koridor Cepat:' : 'Benchmark Corridor Presets:'}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_CORRIDORS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSendCcy(p.send);
                  setRecvCcy(p.recv);
                  setAmountInput(String(p.amount));
                  setFrequency(p.freq);
                  setCorridor(p.corridor);
                }}
                className="rounded-[6px] border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 font-ledger text-[11px] font-medium text-[#3F4756] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={compact ? 'p-4 sm:p-5 space-y-4' : 'grid gap-6 p-4 sm:p-6 lg:grid-cols-12'}>
        {/* Left Controls */}
        <div className={compact ? 'min-w-0 space-y-4' : 'min-w-0 space-y-5 lg:col-span-5'}>
          <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div className="min-w-0">
              <label
                htmlFor={compact ? 'fx-send-compact' : 'fx-send-full'}
                className="mb-1.5 block text-[12px] font-medium text-[#3F4756]"
              >
                {isId ? 'Mata Uang Kirim' : 'Send Currency'}
              </label>
              <select
                id={compact ? 'fx-send-compact' : 'fx-send-full'}
                value={sendCcy}
                onChange={(e) => handleSendChange(e.target.value as CurrencyCode)}
                className="h-[44px] w-full min-w-0 truncate rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 font-ledger text-[13px] font-semibold text-[#0B0F17]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c} — {isId ? CURRENCY_META[c].nameId : CURRENCY_META[c].nameEn}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label={isId ? 'Tukar mata uang' : 'Swap send and receive currencies'}
              className="inline-flex h-[40px] w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#CBD5E1] bg-[#F7F8FA] text-[12px] font-medium text-[#0B0F17] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] sm:h-[44px] sm:w-[44px]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span className="sm:hidden">{isId ? 'Tukar Mata Uang' : 'Swap Currencies'}</span>
            </button>

            <div className="min-w-0">
              <label
                htmlFor={compact ? 'fx-recv-compact' : 'fx-recv-full'}
                className="mb-1.5 block text-[12px] font-medium text-[#3F4756]"
              >
                {isId ? 'Mata Uang Tujuan' : 'Receive Currency'}
              </label>
              <select
                id={compact ? 'fx-recv-compact' : 'fx-recv-full'}
                value={recvCcy}
                onChange={(e) => handleRecvChange(e.target.value as CurrencyCode)}
                className="h-[44px] w-full min-w-0 truncate rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 font-ledger text-[13px] font-semibold text-[#0B0F17]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c} — {isId ? CURRENCY_META[c].nameId : CURRENCY_META[c].nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor={compact ? 'fx-amount-compact' : 'fx-amount-full'}
              className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[12px] font-medium text-[#3F4756]"
            >
              <span>{isId ? 'Nominal Transfer' : 'Transfer Principal'} ({sendCcy})</span>
              <span className="font-ledger text-[11px] text-[#5A6475]">
                {isId ? 'Kurs Tengah:' : 'Mid-Market:'} 1 {sendCcy} = {formatScaledRate(result.midRateScaled12)} {recvCcy}
              </span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-ledger text-[14px] text-[#5A6475]">
                {CURRENCY_META[sendCcy].symbol.trim()}
              </span>
              <input
                id={compact ? 'fx-amount-compact' : 'fx-amount-full'}
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] pl-10 pr-4 font-ledger text-[16px] font-semibold text-[#0B0F17]"
              />
            </div>
          </div>

          {/* Cadence & Rail Toggles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-[#3F4756]">
                {isId ? 'Frekuensi' : 'Cadence'}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
                {(['ONE_OFF', 'MONTHLY'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFrequency(f)}
                    className={`h-[34px] rounded-[4px] text-[12px] font-medium transition-colors whitespace-nowrap ${
                      frequency === f
                        ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                        : 'text-[#5A6475] hover:text-[#0B0F17]'
                    }`}
                  >
                    {f === 'ONE_OFF' ? (isId ? 'Sekali' : 'One-Off') : isId ? 'Bulanan' : 'Monthly'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-[#3F4756]">
                {isId ? 'Jalur Kliring' : 'Clearing Rail'}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
                {(['LOCAL_RAIL', 'SWIFT_OUR'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCorridor(r)}
                    className={`h-[34px] rounded-[4px] text-[12px] font-medium transition-colors whitespace-nowrap ${
                      corridor === r
                        ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                        : 'text-[#5A6475] hover:text-[#0B0F17]'
                    }`}
                  >
                    {r === 'LOCAL_RAIL' ? (isId ? 'Lokal ($0)' : 'Local ($0)') : 'SWIFT OUR'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!compact && (
            <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5 text-[12px] text-[#3F4756]">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                <p>
                  {isId
                    ? `Kliring tujuan ${CURRENCY_META[recvCcy].localRail}. Perhitungan menggunakan fixed-point BigInt 10¹² tanpa pembulatan float.`
                    : `Target settlement rail: ${CURRENCY_META[recvCcy].localRail}. Computed with 10¹² fixed-point BigInt math for zero floating-point drift.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Comparison Ledger */}
        <div className={compact ? 'min-w-0 space-y-3' : 'flex min-w-0 flex-col justify-between space-y-5 lg:col-span-7 lg:border-l lg:border-[#E2E8F0] lg:pl-6'}>
          {/* Annualized Savings Highlight */}
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#ECFDF5] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#065F46]">
                {frequency === 'MONTHLY'
                  ? isId
                    ? 'Estimasi Penghematan Tahunan vs. Bank Komersial'
                    : 'Annualized Cash Savings vs. Commercial Bank'
                  : isId
                    ? 'Estimasi Penghematan per Transfer'
                    : 'Single-Transfer Cash Savings vs. Commercial Bank'}
              </span>
              <span className="font-ledger text-[11px] font-medium text-[#065F46]">
                ▲ {result.platformBps} bps vs. {result.bankBps} bps
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <span
                data-testid="fx-annual-savings"
                className="font-ledger text-[28px] font-bold tracking-tight text-[#065F46]"
              >
                {formatMinorCurrency(result.annualSavingsSendMinor, sendCcy)}
              </span>
              {frequency === 'MONTHLY' && (
                <span className="font-ledger text-[13px] text-[#047857]">
                  ({formatMinorCurrency(result.singleSavingsSendMinor, sendCcy)} /{' '}
                  {isId ? 'transfer' : 'transfer'})
                </span>
              )}
            </div>
          </div>

          {/* Side-by-Side Line-Item Ledger */}
          <div className="overflow-x-auto rounded-[8px] border border-[#E2E8F0]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
                <tr>
                  <th className="px-3.5 py-2.5">{isId ? 'Komponen Biaya' : 'Execution Line Item'}</th>
                  <th className="px-3.5 py-2.5 text-right text-[#047857]">Meridian</th>
                  <th className="px-3.5 py-2.5 text-right text-[#B53E00]">
                    {isId ? 'Bank Komersial' : 'Commercial Bank'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="px-3.5 py-2.5 text-[#3F4756]">
                    {isId ? 'Spread FX (di atas kurs tengah)' : 'FX Spread (above mid-market)'}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-ledger font-semibold text-[#047857]">
                    {result.platformBps} bps
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-ledger text-[#B53E00]">
                    ▼ {result.bankBps} bps
                  </td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 text-[#3F4756]">
                    {isId ? 'Biaya Jalur / Kawat Keluar' : 'Outbound Wire / Rail Fee'}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-ledger font-medium text-[#0B0F17]">
                    {formatMinorCurrency(result.platformRailFeeSendMinor, sendCcy)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-ledger text-[#B53E00]">
                    {formatMinorCurrency(result.bankWireFeeSendMinor, sendCcy)}
                  </td>
                </tr>
                {!compact && (
                  <tr>
                    <td className="px-3.5 py-2.5 text-[#3F4756]">
                      {isId ? 'Potongan Bank Koresponden' : 'Intermediary Lifting Fee'}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-ledger font-medium text-[#047857]">
                      {formatMinorCurrency(0n, recvCcy)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-ledger text-[#B53E00]">
                      {formatMinorCurrency(result.bankLiftingFeeRecvMinor, recvCcy)}
                    </td>
                  </tr>
                )}
                <tr className="bg-[#F7F8FA]">
                  <td className="px-3.5 py-3 font-semibold text-[#0B0F17]">
                    {isId ? 'Dana Diterima Pemasok' : 'Net Recipient Payout'}
                  </td>
                  <td
                    data-testid="fx-platform-payout"
                    className="px-3.5 py-3 text-right font-ledger text-[14px] font-bold text-[#0B0F17]"
                  >
                    {formatMinorCurrency(result.recipientPlatformMinor, recvCcy)}
                  </td>
                  <td
                    data-testid="fx-bank-payout"
                    className="px-3.5 py-3 text-right font-ledger text-[14px] font-medium text-[#5A6475]"
                  >
                    {formatMinorCurrency(result.recipientBankMinor, recvCcy)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#3F4756]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
              {isId ? '0 bps tambahan akhir pekan' : '0 bps weekend surcharge'}
            </span>
            <button
              type="button"
              onClick={handleApplyToKyb}
              className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
            >
              <span>
                {isId ? 'Bawa Koridor ke Aplikasi KYB' : 'Carry Corridor to KYB Application'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
