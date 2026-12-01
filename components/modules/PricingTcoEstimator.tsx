'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';

type DisplayCcy = 'USD' | 'SGD' | 'IDR';

const CCY_MULT: Record<DisplayCcy, { symbol: string; rate: number; zeroDec: boolean }> = {
  USD: { symbol: '$', rate: 1, zeroDec: false },
  SGD: { symbol: 'S$', rate: 1.285, zeroDec: false },
  IDR: { symbol: 'Rp ', rate: 18390, zeroDec: true },
};

function fmtPrice(usd: number, ccy: DisplayCcy): string {
  const { symbol, rate, zeroDec } = CCY_MULT[ccy];
  const v = usd * rate;
  if (zeroDec) return `${symbol}${Math.round(v).toLocaleString('en-US')}`;
  return `${symbol}${Math.round(v).toLocaleString('en-US')}`;
}

export function PricingTcoSection({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [annual, setAnnual] = useState<boolean>(true);
  const [ccy, setCcy] = useState<DisplayCcy>('USD');

  // TCO Estimator State
  const [monthlyFxUsd, setMonthlyFxUsd] = useState<number>(80_000);
  const [idleCashUsd, setIdleCashUsd] = useState<number>(2_000_000);
  const [teamUsers, setTeamUsers] = useState<number>(12);

  const tco = useMemo(() => {
    const isEnterprise = monthlyFxUsd >= 250_000 || idleCashUsd >= 5_000_000 || teamUsers > 25;
    const isScale = !isEnterprise && (monthlyFxUsd >= 50_000 || idleCashUsd >= 500_000 || teamUsers > 5);
    const tier = isEnterprise ? 'enterprise' : isScale ? 'scale' : 'growth';

    const annualSubUsd = tier === 'enterprise' ? 4788 : tier === 'scale' ? (annual ? 756 : 948) : 0;
    const fxBps = tier === 'enterprise' ? 25 : tier === 'scale' ? 35 : 45;
    const annualFxFeeUsd = (monthlyFxUsd * 12 * fxBps) / 10_000;
    const bankFxCostUsd = (monthlyFxUsd * 12 * 250) / 10_000 + 12 * 60;
    const fxSavingsVsBankUsd = Math.max(0, bankFxCostUsd - annualFxFeeUsd);

    const advisoryBps = idleCashUsd >= 10_000_000 ? 15 : idleCashUsd >= 1_000_000 ? 25 : 35;
    const netYieldRate = Math.max(0, 0.042 - advisoryBps / 10_000);
    const annualYieldEarnedUsd = idleCashUsd * netYieldRate;
    const netAnnualCashImpactUsd = annualYieldEarnedUsd + fxSavingsVsBankUsd - annualSubUsd;

    return {
      tier,
      annualSubUsd,
      fxBps,
      fxSavingsVsBankUsd,
      annualYieldEarnedUsd,
      netAnnualCashImpactUsd,
    };
  }, [monthlyFxUsd, idleCashUsd, teamUsers, annual]);

  const plans = [
    {
      id: 'growth' as const,
      name: 'Growth',
      audience: isId ? 'Untuk startup & agensi berkembang' : 'For early-stage teams & agencies',
      monthlyUsd: 0,
      annualMonthlyUsd: 0,
      fxSpread: '45 bps major · 55 bps IDR',
      features: isId
        ? [
            '7 rekening penerimaan lokal (USD, EUR, GBP, SGD, IDR, AUD, JPY)',
            '10 kartu virtual · 5 pengguna tim',
            'Kliring lokal gratis ke 120+ negara',
            'Sinkronisasi Xero, QuickBooks Online & Accurate Online',
            'Biaya penarikan cepat MMF 0,15%',
          ]
        : [
            '7 local receiving accounts (USD, EUR, GBP, SGD, IDR, AUD, JPY)',
            '10 virtual cards · 5 active team users',
            'Free local clearing across 120+ payout markets',
            'Xero, QuickBooks Online & Accurate Online sync',
            '0.15% instant MMF redemption fee',
          ],
    },
    {
      id: 'scale' as const,
      name: 'Scale',
      audience: isId ? 'Untuk operasi lintas negara & tim keuangan' : 'For scaling cross-border finance ops',
      monthlyUsd: 79,
      annualMonthlyUsd: 63,
      fxSpread: '35 bps major · 45 bps IDR',
      highlight: true,
      features: isId
        ? [
            'Kartu virtual & titanium fisik tanpa batas · 25 pengguna',
            'Alur persetujuan maker-checker multi-tingkat',
            'Integrasi NetSuite, Mekari Jurnal & paket DJP Coretax',
            '$0 biaya penarikan cepat MMF hari sama',
            'Pembayaran massal CSV hingga 1.000 penerima',
          ]
        : [
            'Unlimited virtual & titanium physical cards · 25 users',
            'Multi-layer maker-checker payment approvals',
            'Oracle NetSuite, Mekari Jurnal & Coretax export packs',
            '$0 same-day instant MMF redemption fee',
            'Batch payouts up to 1,000 beneficiaries per CSV',
          ],
    },
    {
      id: 'enterprise' as const,
      name: 'Enterprise Treasury',
      audience: isId ? 'Untuk grup multi-entitas & volume tinggi' : 'For multi-entity CFOs & high-volume trade',
      monthlyUsd: 399,
      annualMonthlyUsd: 319,
      fxSpread: '25 bps major · 35 bps IDR',
      features: isId
        ? [
            'Konsolidasi entitas hukum tanpa batas (SG, ID, US, EU)',
            'Tarif manajemen treasuri 15 bps untuk kas >= $10M',
            'Otorisasi wajib kunci perangkat keras FIDO2 & SAML SSO',
            'REST API, Webhook HMAC-SHA256 & feed SFTP CAMT.053',
            'Spesialis Treasuri khusus & prioritas SLA 1 hari kerja',
          ]
        : [
            'Unlimited multi-entity consolidation (SG, ID, US, EU)',
            '15 bps enterprise treasury advisory tier (>=$10M cash)',
            'Enforced FIDO2 hardware key sign-off & SAML 2.0 SSO',
            'Dedicated REST API, signed webhooks & SFTP CAMT.053',
            'Dedicated Treasury Specialist & 1-day priority KYB SLA',
          ],
    },
  ];

  return (
    <div className="space-y-12">
      {/* Billing & Display Currency Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="flex items-center rounded-[6px] border border-[#E2E8F0] bg-[#EEF1F6] p-1">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`h-[34px] rounded-[4px] px-3.5 text-[12px] font-semibold transition-colors ${
              !annual ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475]'
            }`}
          >
            {isId ? 'Bulanan' : 'Monthly'}
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`h-[34px] rounded-[4px] px-3.5 text-[12px] font-semibold transition-colors ${
              annual ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475]'
            }`}
          >
            {isId ? 'Tahunan (Hemat 20%)' : 'Annual (Save 20%)'}
          </button>
        </div>

        <div className="flex items-center rounded-[6px] border border-[#E2E8F0] bg-[#EEF1F6] p-1">
          {(['USD', 'SGD', 'IDR'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCcy(c)}
              className={`h-[34px] rounded-[4px] px-3 font-ledger text-[12px] font-semibold transition-colors ${
                ccy === c ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Tier Plan Matrix */}
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const priceUsd = annual ? plan.annualMonthlyUsd : plan.monthlyUsd;
          const isRec = tco.tier === plan.id;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-[10px] border bg-[#FFFFFF] p-6 ${
                plan.highlight
                  ? 'border-t-2 border-t-[#1D4ED8] border-x-[#E2E8F0] border-b-[#E2E8F0]'
                  : 'border-[#E2E8F0]'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">{plan.name}</h2>
                  {isRec && (
                    <span className="font-ledger text-[11px] font-semibold text-[#1D4ED8]">
                      {isId ? 'Sesuai Profil TCO' : 'Matches TCO Profile'}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[13px] text-[#5A6475]">{plan.audience}</p>

                <div className="mt-5 border-y border-[#E2E8F0] py-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-ledger text-[30px] font-bold tracking-tight text-[#0B0F17]">
                      {priceUsd === 0 ? fmtPrice(0, ccy) : fmtPrice(priceUsd, ccy)}
                    </span>
                    <span className="text-[13px] text-[#5A6475]">
                      / {isId ? 'bulan' : 'month'}
                      {plan.id === 'enterprise' ? (isId ? ' mulai' : '+') : ''}
                    </span>
                  </div>
                  <p className="mt-1 font-ledger text-[12px] font-semibold text-[#047857]">
                    FX: {plan.fxSpread}
                  </p>
                </div>

                <ul className="mt-5 space-y-2.5 text-[13px] text-[#3F4756]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/${locale}/onboarding?plan=${plan.id}`}
                className={`mt-7 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[6px] px-4 text-[13px] font-semibold transition-colors ${
                  plan.highlight
                    ? 'bg-[#1D4ED8] text-[#FFFFFF] hover:bg-[#1E40AF]'
                    : 'border border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
                }`}
              >
                <span>
                  {plan.id === 'enterprise'
                    ? isId
                      ? 'Hubungi Tim Treasuri'
                      : 'Configure Enterprise Plan'
                    : isId
                      ? `Mulai dengan ${plan.name}`
                      : `Start With ${plan.name}`}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Interactive Total Cost of Ownership (TCO) Estimator */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <h2 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId ? 'Estimator Dampak Kas Bersih Tahunan (TCO)' : 'Annual Net Cash Impact (TCO) Estimator'}
              </h2>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Bandingkan biaya platform terhadap imbal hasil treasuri dan penghematan spread FX bank.'
                  : 'Weigh software subscription against modeled USD MMF yield and commercial bank FX spread savings.'}
              </p>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[13px]">
                <label htmlFor="tco-fx" className="font-medium text-[#3F4756]">
                  {isId ? 'Volume FX Bulanan (USD)' : 'Monthly FX Volume (USD)'}
                </label>
                <span className="font-ledger font-bold text-[#0B0F17]">${monthlyFxUsd.toLocaleString('en-US')}</span>
              </div>
              <input
                id="tco-fx"
                type="range"
                min={10_000}
                max={500_000}
                step={10_000}
                value={monthlyFxUsd}
                onChange={(e) => setMonthlyFxUsd(Number(e.target.value))}
                className="ledger-range w-full"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[13px]">
                <label htmlFor="tco-cash" className="font-medium text-[#3F4756]">
                  {isId ? 'Saldo Kas Treasuri (USD)' : 'Idle Treasury Cash (USD)'}
                </label>
                <span className="font-ledger font-bold text-[#0B0F17]">${idleCashUsd.toLocaleString('en-US')}</span>
              </div>
              <input
                id="tco-cash"
                type="range"
                min={100_000}
                max={10_000_000}
                step={100_000}
                value={idleCashUsd}
                onChange={(e) => setIdleCashUsd(Number(e.target.value))}
                className="ledger-range w-full"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[13px]">
                <label htmlFor="tco-users" className="font-medium text-[#3F4756]">
                  {isId ? 'Jumlah Pengguna Keuangan' : 'Active Finance Users'}
                </label>
                <span className="font-ledger font-bold text-[#0B0F17]">{teamUsers}</span>
              </div>
              <input
                id="tco-users"
                type="range"
                min={1}
                max={60}
                step={1}
                value={teamUsers}
                onChange={(e) => setTeamUsers(Number(e.target.value))}
                className="ledger-range w-full"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <span className="text-[13px] font-semibold text-[#0B0F17]">
                  {isId ? 'Estimasi Dampak Kas Bersih Tahunan' : 'Estimated Net Annual Economic Return'}
                </span>
                <span className="font-ledger text-[12px] font-semibold text-[#1D4ED8] uppercase">
                  {tco.tier} · {tco.fxBps} bps
                </span>
              </div>

              <p className="mt-4 font-ledger text-[34px] font-bold tracking-tight text-[#047857]">
                +${Math.round(tco.netAnnualCashImpactUsd).toLocaleString('en-US')}{' '}
                <span className="text-[14px] font-normal text-[#5A6475]">/ yr</span>
              </p>

              <dl className="mt-5 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] text-[13px]">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#3F4756]">
                    {isId ? 'Estimasi Imbal Hasil MMF USD Bersih' : 'Modeled Net USD MMF Yield Earned'}
                  </dt>
                  <dd className="font-ledger font-semibold text-[#047857]">
                    +${Math.round(tco.annualYieldEarnedUsd).toLocaleString('en-US')}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#3F4756]">
                    {isId ? 'Penghematan Spread FX vs. Bank (250 bps)' : 'FX Spread & Wire Savings vs. Commercial Bank'}
                  </dt>
                  <dd className="font-ledger font-semibold text-[#047857]">
                    +${Math.round(tco.fxSavingsVsBankUsd).toLocaleString('en-US')}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#3F4756]">
                    {isId ? 'Biaya Langganan Platform Tahunan' : 'Annual Platform Subscription'}
                  </dt>
                  <dd className="font-ledger font-medium text-[#B53E00]">
                    -${tco.annualSubUsd.toLocaleString('en-US')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#5A6475]">
                {isId
                  ? 'Yield bersifat indikatif & variabel; bukan simpanan bank/FDIC/SDIC/LPS.'
                  : 'Yield is indicative & variable; money market funds are non-deposit securities.'}
              </span>
              <Link
                href={`/${locale}/onboarding?plan=${tco.tier}&cash=${idleCashUsd}`}
                className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF] whitespace-nowrap"
              >
                <span>{isId ? 'Ajukan Paket Direkomendasikan' : 'Apply With Recommended Plan'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
