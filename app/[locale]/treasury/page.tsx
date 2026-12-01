import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { CustodyDisclosureBanner } from '@/components/trust/CustodyDisclosureBanner';
import { TreasuryRunwaySimulator } from '@/components/modules/TreasuryRunwaySimulator';
import { MultiEntityExposureConsole } from '@/components/modules/MultiEntityExposureConsole';

export default async function TreasuryHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Treasuri & Likuiditas' : 'Treasury & Yield', path: `/${locale}/treasury` },
  ];

  const faqs = isId
    ? [
        {
          question: 'Apakah dana pada instrumen Money Market Fund (MMF) dijamin oleh FDIC, SDIC, atau LPS?',
          answer:
            'Tidak. Reksa dana pasar uang merupakan efek/sekuritas yang disimpan terpisah atas nama nasabah pada pialang berizin FINRA/SIPC atau Bank Kustodian OJK, bukan simpanan bank yang dijamin FDIC, SDIC, maupun LPS.',
        },
        {
          question: 'Seberapa cepat dana MMF dapat dicairkan kembali ke rekening operasional?',
          answer:
            'Instruksi penarikan USD yang dikirim sebelum pukul 15:00 ET diproses dengan likuiditas hari sama (T+0). Penarikan SGD dan EUR diproses T+0 / T+1 hari kerja tanpa biaya penarikan di paket Scale dan Enterprise.',
        },
        {
          question: 'Bagaimana perlakuan pajak (W-8BEN-E / W-9) dan pencatatan jurnal dividen MMF?',
          answer:
            'Entitas non-AS melengkapi formulir W-8BEN-E secara digital saat onboarding. Imbal hasil bulanan otomatis disinkronkan ke akun pendapatan bunga pada Xero, NetSuite, atau Accurate Online.',
        },
      ]
    : [
        {
          question: 'Are Treasury Money Market Funds insured by the FDIC, SDIC, or LPS?',
          answer:
            'No. Money market funds are investment securities held in customer-titled segregated accounts at licensed broker-dealers or custodian banks, not bank deposits, and are subject to market risk.',
        },
        {
          question: 'How quickly can Treasury reserves be redeemed back to operating checking?',
          answer:
            'USD redemption requests submitted before 3:00 PM ET settle same-day (T+0). SGD and EUR sovereign liquidity funds settle T+0 / T+1 business day with $0 instant redemption fees on Scale and Enterprise.',
        },
        {
          question: 'How are W-8BEN-E / W-9 tax forms and monthly MMF dividend journals handled?',
          answer:
            'Non-US corporate entities complete digital W-8BEN-E documentation during onboarding. Monthly accrued dividends auto-post to interest-income GL accounts in NetSuite, Xero, QuickBooks, and Accurate Online.',
        },
      ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeSoftwareApp: true,
    breadcrumbs,
    faqs,
  });

  const rateBoard = [
    { fund: 'USD U.S. Treasury MMF', gross: '4.20%', net: '3.95%', cutoff: 'T+0 (3:00 PM ET)', benchmark: 'US 3m T-Bill 4.23%' },
    { fund: 'EUR Sovereign Liquidity MMF', gross: '2.65%', net: '2.40%', cutoff: 'T+0 / T+1 CET', benchmark: 'ECB Deposit 2.65%' },
    { fund: 'SGD Institutional Liquidity MMF', gross: '2.15%', net: '1.90%', cutoff: 'T+0 / T+1 SGT', benchmark: 'MAS 4w Bill 2.01%' },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      {/* 1. Treasury Hero & Benchmark Rate Board */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-6">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {isId ? 'Acuan Pasar Uang · Per 30 November 2026' : 'Institutional MMF Benchmarks · As of Nov 30, 2026'}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
              {isId
                ? 'Optimalkan Cadangan Kas Multi-Mata Uang Tanpa Mengunci Likuiditas.'
                : 'Put Idle Multi-Currency Reserves to Work Without Locking Up Liquidity.'}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Alokasikan cadangan kas USD, SGD, dan EUR ke reksa dana pasar uang berbasiskan obligasi negara dengan batas saldo operasional otomatis dan pemisahan kustodi penuh.'
                : 'Deploy idle USD, SGD, and EUR reserves into 99.5%+ sovereign-backed money market funds held at independent securities custodians with automated checking floors.'}
            </p>
            <div className="pt-2">
              <CustodyDisclosureBanner locale={locale} variant="non-deposit-yield" />
            </div>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[#0B0F17]">
                {isId ? 'Papan Imbal Hasil Indikatif (Biaya 25 bps)' : 'Indicative Modeling Yield Board (@ 25 bps Tier)'}
              </p>
              <span className="font-ledger text-[11px] text-[#5A6475]">Variable APY</span>
            </div>
            <div className="overflow-x-auto rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF]">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[#5A6475]">
                  <tr>
                    <th className="px-3.5 py-2.5">{isId ? 'Instrumen' : 'Fund Mandate'}</th>
                    <th className="px-3 py-2.5 text-right">{isId ? 'Bruto' : 'Gross'}</th>
                    <th className="px-3 py-2.5 text-right text-[#047857]">{isId ? 'Bersih' : 'Net'}</th>
                    <th className="px-3.5 py-2.5 text-right">{isId ? 'Likuiditas' : 'Liquidity'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {rateBoard.map((r) => (
                    <tr key={r.fund}>
                      <td className="px-3.5 py-3">
                        <p className="font-semibold text-[#0B0F17]">{r.fund}</p>
                        <p className="font-ledger text-[10px] text-[#5A6475]">{r.benchmark}</p>
                      </td>
                      <td className="px-3 py-3 text-right font-ledger text-[#3F4756]">{r.gross}</td>
                      <td className="px-3 py-3 text-right font-ledger text-[14px] font-bold text-[#047857]">
                        {r.net}
                      </td>
                      <td className="px-3.5 py-3 text-right font-ledger text-[11px] text-[#3F4756]">
                        {r.cutoff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Module 2: Treasury Yield & Runway Simulator */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl">
            <h2 className="font-display text-[26px] font-bold text-[#0B0F17]">
              {isId
                ? 'Simulator Imbal Hasil Multi-Mata Uang & Perpanjangan Runway'
                : 'Multi-Currency Treasury Yield & Cash Runway Simulator'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#3F4756]">
              {isId
                ? 'Kurva spline kubik monoton Fritsch–Carlson tanpa overshoot membandingkan portofolio Treasuri terhadap giro komersial 0,05%.'
                : 'Monotone Fritsch–Carlson SVG trajectory comparing net sovereign MMF accrual against 0.05% commercial checking.'}
            </p>
          </div>
          <TreasuryRunwaySimulator locale={locale} />
        </div>
      </section>

      {/* 3. Multi-Entity Liquidity & FX Stress Console */}
      <section className="border-b border-[#E2E8F0] bg-[#0B0F17] py-14 text-[#F8FAFC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl">
            <h2 className="font-display text-[26px] font-bold text-[#F8FAFC]">
              {isId ? 'Konsol Likuiditas Multi-Entitas & Uji Stres Kurs' : 'Multi-Entity Liquidity & FX Stress Console'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#CBD5E1]">
              {isId
                ? 'Pantau eksposur USD, SGD, EUR, dan IDR lintas entitas hukum secara instan.'
                : 'Monitor group USD, SGD, EUR, and IDR exposure and model +/-10% revaluation shocks.'}
            </p>
          </div>
          <MultiEntityExposureConsole locale={locale} />
        </div>
      </section>

      {/* 4. Advisory Fee Tiers & Auto-Sweep Rules */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-[10px] border border-[#E2E8F0] p-6 lg:col-span-6">
            <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
              {isId ? 'Struktur Biaya Manajemen Transparan' : 'Transparent Tiered Advisory Schedule'}
            </h2>
            <dl className="mt-4 divide-y divide-[#E2E8F0] text-[13px]">
              <div className="flex justify-between py-3">
                <dt className="text-[#3F4756]">$100K – $999,999 AUM</dt>
                <dd className="font-ledger font-bold text-[#0B0F17]">35 bps / yr</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#3F4756]">$1,000,000 – $9,999,999 AUM</dt>
                <dd className="font-ledger font-bold text-[#047857]">25 bps / yr</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#3F4756]">$10,000,000+ AUM (Enterprise)</dt>
                <dd className="font-ledger font-bold text-[#1D4ED8]">15 bps / yr</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6 lg:col-span-6">
            <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
              {isId ? 'Aturan Batas Saldo Operasional Otomatis' : 'Automated Operating-Floor Sweep Rules'}
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Tetapkan batas kas minimum (mis. $250.000) di rekening operasional. Dana berlebih otomatis dialihkan ke MMF, dan otomatis ditarik kembali jika saldo mendekati jadwal gaji atau faktur pemasok.'
                : 'Define a checking floor (e.g., $250,000). Excess inflows sweep automatically into sovereign MMFs and redeem ahead of payroll or AP vendor schedules so payments never fail.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/onboarding?tier=treasury`}
                className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
              >
                <span>{isId ? 'Buka Akun Treasuri' : 'Open Treasury Account'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/security#custody`}
                className="inline-flex h-[40px] items-center rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17]"
              >
                {isId ? 'Tinjau Kustodi Efek' : 'Inspect Securities Custody'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Visible Treasury Due Diligence FAQ */}
      <section className="bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6">
          <h2 className="font-display text-[24px] font-bold text-[#0B0F17]">
            {isId ? 'Pertanyaan Uji Tuntas Treasuri (FAQ)' : 'Treasury Due Diligence FAQ'}
          </h2>
          <div className="mt-6 space-y-4">
            {faqs.map((item) => (
              <div key={item.question} className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5">
                <h3 className="text-[15px] font-semibold text-[#0B0F17]">{item.question}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
