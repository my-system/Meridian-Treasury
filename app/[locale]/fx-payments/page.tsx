import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Layers, Clock, Code2 } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { FxSavingsCalculator } from '@/components/modules/FxSavingsCalculator';
import { CorridorRailsMatrix } from '@/components/fx/CorridorRailsMatrix';

const INTERBANK_BOARD = [
  { pair: 'USD / IDR', mid: '18,390.00', tier: '35–55 bps' },
  { pair: 'USD / SGD', mid: '1.2850', tier: '25–45 bps' },
  { pair: 'EUR / USD', mid: '1.1000', tier: '25–45 bps' },
  { pair: 'GBP / USD', mid: '1.3180', tier: '25–45 bps' },
  { pair: 'AUD / USD', mid: '0.6800', tier: '25–45 bps' },
  { pair: 'USD / JPY', mid: '159.51', tier: '25–45 bps' },
];

export default async function FxPaymentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'FX & Pembayaran Global' : 'FX & Payments', path: `/${locale}/fx-payments` },
  ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeSoftwareApp: true,
    breadcrumbs,
  });

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      {/* 1. FX Hero & Live Interbank Rate Board */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-6">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {isId ? '0 bps Biaya Akhir Pekan · 120+ Negara Kliring Lokal' : '0 bps Weekend Surcharge · 120+ Local Payout Markets'}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
              {isId
                ? 'Eksekusi FX Interbank & Kliring Lokal Lintas 120+ Pasar Global.'
                : 'Interbank FX Execution and Local Clearing Across 120+ Markets.'}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Bandingkan langsung kurs tengah interbank dan tarif bps Meridian terhadap spread Telegraphic Transfer bank komersial serta biaya koresponden SWIFT.'
                : 'Benchmark live mid-market cross rates and published basis-point tiers directly against commercial bank Telegraphic Transfer markups and intermediary lifting fees.'}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[#0B0F17]">
                {isId ? 'Papan Kurs Tengah Pasar (Nov 2026)' : 'Mid-Market FX Benchmark Board (Nov 2026)'}
              </p>
              <span className="font-ledger text-[11px] text-[#047857]">0% Weekend Fee</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {INTERBANK_BOARD.map((item) => (
                <div key={item.pair} className="rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                  <p className="font-ledger text-[11px] text-[#5A6475]">{item.pair}</p>
                  <p className="mt-1 font-ledger text-[16px] font-bold text-[#0B0F17]">{item.mid}</p>
                  <p className="mt-0.5 font-ledger text-[10px] text-[#047857]">{item.tier}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Full Module 1: FX Savings Comparator */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl">
            <h2 className="font-display text-[26px] font-bold text-[#0B0F17]">
              {isId
                ? 'Kalkulator Perbandingan Spread FX & Biaya Bank (Presisi BigInt 10¹²)'
                : 'Cross-Border FX Spread & Commercial Bank Comparator'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#3F4756]">
              {isId
                ? 'Hitung selisih dana diterima pemasok secara eksak pada koridor USD, EUR, GBP, SGD, IDR, AUD, dan JPY.'
                : 'Audit exact recipient payout deltas across USD, EUR, GBP, SGD, IDR, AUD, and JPY with zero floating-point drift.'}
            </p>
          </div>
          <FxSavingsCalculator locale={locale} />
        </div>
      </section>

      {/* 3. Local Clearing Rails vs. Legacy SWIFT Matrix + MT-103 */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <CorridorRailsMatrix locale={locale} />
        </div>
      </section>

      {/* 4. Batch Payouts, Rate Locks & Single-Call FX API */}
      <section className="bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
              <Layers className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[17px] font-bold text-[#0B0F17]">
                {isId ? 'Pembayaran Massal hingga 1.000 Penerima' : 'Batch Payouts up to 1,000 Beneficiaries'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Unggah satu berkas CSV atau kirim via API untuk melunasi kontraktor dan pemasok multi-mata uang dalam satu persetujuan.'
                  : 'Upload one multi-currency CSV or trigger batch disbursements across 120+ markets under a single maker-checker sign-off.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
              <Clock className="h-5 w-5 text-[#047857]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[17px] font-bold text-[#0B0F17]">
                {isId ? 'Target Kurs & Konversi Terjadwal' : 'Target-Rate Alerts & Scheduled FX'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Atur konversi otomatis ketika USD/IDR atau EUR/USD menyentuh ambang anggaran faktur dagang Anda.'
                  : 'Automate currency conversions when USD/IDR, USD/SGD, or EUR/USD reaches your invoice budget threshold.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
              <Code2 className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[17px] font-bold text-[#0B0F17]">
                {isId ? 'API Konversi + Pencairan Tunggal' : 'Single-Call FX + Disbursement API'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Konversi USD/SGD ke IDR dan cairkan langsung ke rekening lokal dalam satu panggilan API tanpa menahan eksposur IDR menganggur.'
                  : 'Convert USD/SGD into IDR and settle domestically in one idempotent API call—eliminating idle local-currency balance risk.'}
              </p>
              <Link
                href={`/${locale}/products/accounting-erp-api`}
                className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D4ED8]"
              >
                <span>{isId ? 'Inspeksi payload API & webhook' : 'Inspect API & webhook payload'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
