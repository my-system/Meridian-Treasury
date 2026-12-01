'use client';

import React, { useState } from 'react';
import { FileCheck, Printer } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';

type RegionFilter = 'APAC' | 'US' | 'EU';

const CORRIDOR_ROWS: ReadonlyArray<{
  region: RegionFilter;
  market: string;
  currency: string;
  localRail: string;
  localSpeed: string;
  localFee: string;
  bankSwiftComparison: string;
}> = [
  {
    region: 'APAC',
    market: 'Indonesia',
    currency: 'IDR',
    localRail: 'BI-FAST / Local Partner PJP',
    localSpeed: '24/7 Instant – Same-Day',
    localFee: '$0.00',
    bankSwiftComparison: '$35 wire + $25 lifting + 320 bps',
  },
  {
    region: 'APAC',
    market: 'Singapore',
    currency: 'SGD',
    localRail: 'FAST / GIRO / PayNow',
    localSpeed: '24/7 Instant',
    localFee: '$0.00',
    bankSwiftComparison: 'S$30 wire + 250 bps TT spread',
  },
  {
    region: 'APAC',
    market: 'Australia',
    currency: 'AUD',
    localRail: 'NPP / Osko / BSB',
    localSpeed: 'Instant – Same-Day',
    localFee: '$0.00',
    bankSwiftComparison: 'A$35 wire + 250 bps TT spread',
  },
  {
    region: 'APAC',
    market: 'Japan',
    currency: 'JPY',
    localRail: 'Zengin Domestic Clearing',
    localSpeed: 'Same-Day (JST Cutoff)',
    localFee: '$0.00',
    bankSwiftComparison: '¥4,500 wire + 250 bps TT spread',
  },
  {
    region: 'US',
    market: 'United States',
    currency: 'USD',
    localRail: 'Same-Day ACH / Fedwire',
    localSpeed: 'Same-Day (ET Cutoff)',
    localFee: '$0.00',
    bankSwiftComparison: '$35 wire + $25 lifting fee',
  },
  {
    region: 'EU',
    market: 'Eurozone (36 SEPA Markets)',
    currency: 'EUR',
    localRail: 'SEPA Instant / SCT',
    localSpeed: '< 10 Seconds (24/7)',
    localFee: '$0.00',
    bankSwiftComparison: '€25–€40 SWIFT + 250 bps',
  },
  {
    region: 'EU',
    market: 'United Kingdom',
    currency: 'GBP',
    localRail: 'Faster Payments Service (FPS)',
    localSpeed: '24/7 Instant',
    localFee: '$0.00',
    bankSwiftComparison: '£25 SWIFT + 250 bps',
  },
];

export function CorridorRailsMatrix({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [region, setRegion] = useState<RegionFilter>('APAC');
  const [showMt103, setShowMt103] = useState<boolean>(false);

  const rows = CORRIDOR_ROWS.filter((r) => r.region === region);

  return (
    <div className="space-y-8">
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] bg-[#F7F8FA] px-6 py-4">
          <div>
            <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
              {isId
                ? 'Matriks Jalur Kliring Lokal vs. SWIFT Konvensional'
                : 'Local Clearing Rails vs. Legacy SWIFT Matrix'}
            </h2>
            <p className="text-[13px] text-[#3F4756]">
              {isId
                ? 'Kirim melalui jaringan domestik ($0) atau SWIFT OUR ($15 flat) dengan jaminan nominal utuh.'
                : 'Route over domestic clearing ($0 fee) or guaranteed-full-amount SWIFT OUR ($15 flat).'}
            </p>
          </div>
          <div className="flex rounded-[6px] bg-[#EEF1F6] p-1">
            {(
              [
                { id: 'APAC', label: 'APAC & SEA' },
                { id: 'US', label: 'US & Americas' },
                { id: 'EU', label: 'UK & Europe' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegion(r.id)}
                className={`h-[34px] rounded-[4px] px-3 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  region === r.id ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
              <tr>
                <th className="px-6 py-3">{isId ? 'Pasar' : 'Market'}</th>
                <th className="px-4 py-3">{isId ? 'Mata Uang' : 'Currency'}</th>
                <th className="px-4 py-3">{isId ? 'Jalur Lokal Meridian' : 'Meridian Local Rail'}</th>
                <th className="px-4 py-3">{isId ? 'Kecepatan' : 'Settlement SLA'}</th>
                <th className="px-4 py-3 text-right">{isId ? 'Biaya Jalur' : 'Rail Fee'}</th>
                <th className="px-6 py-3 text-right">{isId ? 'Banding Bank SWIFT' : 'Legacy Bank SWIFT'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {rows.map((row) => (
                <tr key={row.market} className="hover:bg-[#F7F8FA]">
                  <td className="px-6 py-3.5 font-semibold text-[#0B0F17]">{row.market}</td>
                  <td className="px-4 py-3.5 font-ledger font-semibold text-[#1D4ED8]">{row.currency}</td>
                  <td className="px-4 py-3.5 text-[#3F4756]">{row.localRail}</td>
                  <td className="px-4 py-3.5 font-ledger text-[12px] text-[#047857]">{row.localSpeed}</td>
                  <td className="px-4 py-3.5 text-right font-ledger font-bold text-[#047857]">{row.localFee}</td>
                  <td className="px-6 py-3.5 text-right font-ledger text-[12px] text-[#B53E00]">
                    {row.bankSwiftComparison}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Instant MT-103 Settlement Proof Preview */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-display text-[18px] font-bold text-[#0B0F17]">
              {isId
                ? 'Bukti Penyelesaian Instan MT-103 & Kliring Lokal untuk Pelepasan Kargo'
                : 'Instant MT-103 & Local Rail Settlement Proof for Cargo Release'}
            </h3>
            <p className="mt-1 text-[13px] text-[#3F4756]">
              {isId
                ? 'Setiap transfer internasional menghasilkan bukti UETR / MT-103 terverifikasi yang dapat langsung dikirim ke pemasok beserta hasil skrining OFAC/PPATK.'
                : 'Every cross-border wire emits an immutable UETR / MT-103 confirmation immediately after dual-control authorization and AML/OFAC screening.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMt103((v) => !v)}
            className="inline-flex h-[40px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17] hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            <FileCheck className="h-4 w-4" aria-hidden="true" />
            <span>
              {showMt103
                ? isId
                  ? 'Tutup Contoh MT-103'
                  : 'Hide Sample MT-103'
                : isId
                  ? 'Pratinjau Bukti MT-103'
                  : 'Inspect Sample MT-103 Proof'}
            </span>
          </button>
        </div>

        {showMt103 && (
          <div className="mt-5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="font-ledger text-[12px] font-bold text-[#0B0F17]">
                SWIFT FIN MT-103 · UETR: 9b4d7c12-61a8-4f22-b891-0e4a9d811c04
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 font-ledger text-[11px] font-semibold text-[#1D4ED8]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print PDF</span>
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto font-ledger text-[12px] leading-relaxed text-[#3F4756]">
{`:20:MRDN2026113008491
:23B:CRED
:32A:261130USD50000,00
:33B:IDR915362250,
:36:18307,245
:50K:/849201943318
PT NUSANTARA GLOBAL TRADE
JAKARTA SELATAN, INDONESIA
:59:/014882910441
PT MITRA TEKSTIL BANDUNG
:70:INV-2026-1184 RAW YARN SHIPMENT
:71A:OUR (ZERO BENEFICIARY DEDUCTION)`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
