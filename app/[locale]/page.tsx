import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ShieldCheck, Landmark, Layers } from 'lucide-react';
import { DICTIONARIES, isValidLocale } from '@/lib/i18n/dictionaries';
import { PRODUCTS } from '@/lib/data/products';
import { CASE_STUDIES } from '@/lib/data/customers';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { CustodyDisclosureBanner } from '@/components/trust/CustodyDisclosureBanner';
import {
  BottomCtaButtons,
  HeroCtaRow,
  HeroQuickRoiFrame,
} from '@/components/home/HeroInteractiveSplit';
import { MultiEntityExposureConsole } from '@/components/modules/MultiEntityExposureConsole';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = DICTIONARIES[locale];
  const isId = locale === 'id';
  const featuredCases = CASE_STUDIES.slice(0, 3);

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeFinancialService: true,
    includeSoftwareApp: true,
  });

  return (
    <>
      <JsonLdScript data={jsonLd} />

      {/* 1. Architectural Hero & Live FX/Yield Split */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-[1280px] items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16 lg:px-8">
          <div className="min-w-0 space-y-6 lg:col-span-6 lg:pt-2">
            <p className="font-ledger text-[12px] font-medium text-[#047857]">
              USD · EUR · GBP · SGD · IDR · AUD · JPY
            </p>
            <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#0B0F17]">
              {dict.home.heroTitle}
            </h1>
            <p className="max-w-[60ch] text-[16px] leading-[1.6] text-[#3F4756]">
              {dict.home.heroSubtitle}
            </p>

            <HeroCtaRow locale={locale} />

            <CustodyDisclosureBanner locale={locale} variant="compact" />
          </div>

          <div className="min-w-0 lg:col-span-6">
            <HeroQuickRoiFrame locale={locale} />
          </div>
        </div>
      </section>

      {/* 2. Institutional Telemetry Strip */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 divide-y divide-[#E2E8F0] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {dict.home.telemetry.map((kpi) => (
            <Link
              key={kpi.label}
              href={`/${locale}${kpi.href}`}
              className="group block px-6 py-6 transition-colors hover:bg-[#FFFFFF]"
            >
              <p className="font-ledger text-[22px] font-bold tracking-tight text-[#0B0F17] group-hover:text-[#1D4ED8]">
                {kpi.value}
              </p>
              <p className="mt-1 text-[13px] text-[#3F4756]">{kpi.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Live Multi-Entity Cashflow & FX Exposure Console (Module 4 — Dark Accent Band) */}
      <section className="border-b border-[#E2E8F0] bg-[#0B0F17] py-16 text-[#F8FAFC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <p className="font-ledger text-[12px] font-semibold text-[#34D399]">
              {dict.home.consoleKicker}
            </p>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-[34px]">
              {dict.home.consoleTitle}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">
              {dict.home.consoleSubtitle}
            </p>
          </div>

          <MultiEntityExposureConsole locale={locale} />
        </div>
      </section>

      {/* 4. 6-Pillar Platform Suite Bento Grid */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[#0B0F17] sm:text-[32px]">
                {dict.home.suiteTitle}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#3F4756]">
                {dict.home.suiteSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              <span>{isId ? 'Bandingkan semua 6 modul' : 'Explore full 6-module suite'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((prod) => (
              <Link
                key={prod.slug}
                href={`/${locale}/products/${prod.slug}`}
                className="group flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 transition-colors hover:border-[#1D4ED8]"
              >
                <div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-ledger font-semibold text-[#5A6475]">{prod.indexLabel}.</span>
                    <span className="font-ledger font-medium text-[#047857]">{prod.slaBadge}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[18px] font-bold text-[#0B0F17] group-hover:text-[#1D4ED8]">
                    {prod.title[locale]}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#3F4756]">
                    {prod.shortDesc[locale]}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8]">
                  <span>{isId ? 'Detail teknis' : 'Inspect module'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Cross-Border FX vs. Commercial Bank Proof Band */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-16">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-5">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {isId ? 'Audit Koridor USD → IDR ($50.000/Bln)' : 'Audited Benchmark · $50,000/mo USD → IDR'}
            </p>
            <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[#0B0F17]">
              {dict.home.fxProofTitle}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">{dict.home.fxProofSubtitle}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${locale}/fx-payments`}
                className="inline-flex h-[42px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
              >
                <span>{isId ? 'Buka Kalkulator FX Lengkap' : 'Open Full FX Comparator'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/pricing`}
                className="inline-flex h-[42px] items-center rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
              >
                {isId ? 'Lihat Jadwal Biaya' : 'View Fee Schedule'}
              </Link>
            </div>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-[12px] font-semibold text-[#065F46]">
                  {isId ? 'Total Penghematan Tahunan (12x Transfer)' : 'Annualized Cash Savings (12 Monthly Payouts)'}
                </p>
                <p className="mt-1 font-ledger text-[30px] font-bold text-[#047857]">
                  $17,206.56 <span className="text-[14px] font-normal text-[#5A6475]">(-86.4%)</span>
                </p>
              </div>
              <span className="font-ledger text-[12px] text-[#5A6475]">
                Mid-Market: 1 USD = 18,390.00 IDR
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold text-[#5A6475]">
                  <tr>
                    <th className="py-2.5">{isId ? 'Item' : 'Line Item'}</th>
                    <th className="py-2.5 text-right text-[#047857]">Meridian (Local)</th>
                    <th className="py-2.5 text-right text-[#B53E00]">
                      {isId ? 'Bank Komersial' : 'Commercial Bank'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr>
                    <td className="py-2.5 text-[#3F4756]">{isId ? 'Spread FX' : 'FX Markup'}</td>
                    <td className="py-2.5 text-right font-ledger font-semibold text-[#047857]">45 bps</td>
                    <td className="py-2.5 text-right font-ledger text-[#B53E00]">▼ 320 bps</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#3F4756]">{isId ? 'Biaya Kawat + Koresponden' : 'Wire + Lifting Fees'}</td>
                    <td className="py-2.5 text-right font-ledger font-semibold text-[#047857]">$0.00</td>
                    <td className="py-2.5 text-right font-ledger text-[#B53E00]">$35 + $25</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-[#0B0F17]">{isId ? 'Diterima Pemasok (IDR)' : 'Recipient Payout (IDR)'}</td>
                    <td className="py-2.5 text-right font-ledger font-bold text-[#0B0F17]">Rp 915,362,250</td>
                    <td className="py-2.5 text-right font-ledger text-[#5A6475]">Rp 888,993,197</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-[#065F46]">{isId ? 'Selisih per Transfer' : 'Single-Transfer Savings'}</td>
                    <td colSpan={2} className="py-2.5 text-right font-ledger font-bold text-[#047857]">
                      ▲ +$1,433.88 / transfer
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Custody, Safeguarding & Audit Architecture Band */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-4">
            <h2 className="font-display text-[26px] font-bold tracking-[-0.02em] text-[#0B0F17]">
              {dict.home.custodyTitle}
            </h2>
            <p className="text-[14px] leading-relaxed text-[#3F4756]">{dict.home.custodySubtitle}</p>
            <div className="pt-2">
              <Link
                href={`/${locale}/security`}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
              >
                <span>{dict.home.custodyCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
              <Landmark className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[15px] font-bold text-[#0B0F17]">
                {isId ? 'Sweep FDIC AS ($5M)' : 'US FDIC Sweep (Up to $5M)'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Dana operasional USD ditempatkan pada bank mitra Member FDIC hingga 20 bank sesuai 12 CFR Part 328.'
                  : 'Operating USD held at Member FDIC partner banks across up to 20 sweep banks under 12 CFR Part 328.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
              <ShieldCheck className="h-5 w-5 text-[#047857]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[15px] font-bold text-[#0B0F17]">
                {isId ? 'Trust MAS s.23 & PJP BI' : 'SG MAS s.23 & ID BI PJP'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Dana Singapura dilindungi rekening trust hari kerja berikutnya (non-SDIC); kliring IDR via mitra PJP berizin BI.'
                  : 'Singapore funds safeguarded next business day in Tier-1 trust accounts (non-SDIC); IDR via BI-licensed PJP rails.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
              <Layers className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[15px] font-bold text-[#0B0F17]">
                {isId ? 'Kustodian Efek Terpisah' : 'Ring-Fenced MMF Custody'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Unit MMF disimpan atas nama nasabah di broker FINRA/SIPC & Bank Kustodian berizin OJK (bukan simpanan bank).'
                  : 'Customer-titled money market securities held at FINRA/SIPC broker-dealers & OJK Bank Kustodian (non-deposit).'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Quantified CFO ROI Case Studies Strip */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[#0B0F17]">
                {dict.home.casesTitle}
              </h2>
              <p className="mt-2 text-[14px] text-[#3F4756]">{dict.home.casesSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/customers`}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              <span>{dict.home.casesAllLink}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredCases.map((cs) => (
              <Link
                key={cs.slug}
                href={`/${locale}/customers/${cs.slug}`}
                className="group flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 transition-colors hover:border-[#1D4ED8]"
              >
                <div>
                  <p className="font-ledger text-[11px] font-medium text-[#5A6475]">
                    {cs.corridors} · {cs.erpStack}
                  </p>
                  <p className="mt-3 font-ledger text-[24px] font-bold text-[#047857]">
                    {cs.kpis[0].value}
                  </p>
                  <h3 className="mt-1.5 font-display text-[16px] font-bold leading-snug text-[#0B0F17] group-hover:text-[#1D4ED8]">
                    {cs.headline[locale]}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">{cs.summary[locale]}</p>
                </div>

                <div className="mt-5 flex items-center gap-2.5 border-t border-[#E2E8F0] pt-4">
                  <img
                    src={cs.portraitSrc}
                    alt={cs.executiveName}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 rounded-full border border-[#E2E8F0] object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-[#0B0F17]">{cs.executiveName}</p>
                    <p className="truncate text-[11px] text-[#5A6475]">{cs.executiveRole[locale]}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Bottom Conversion Band */}
      <section className="bg-[#0B0F17] py-16 text-center text-[#F8FAFC]">
        <div className="mx-auto max-w-[780px] px-4 sm:px-6">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] sm:text-[36px]">
            {dict.home.bottomTitle}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">{dict.home.bottomSubtitle}</p>
          <BottomCtaButtons locale={locale} />
          <p className="mt-6 font-ledger text-[11px] text-[#A6B5C9]">{dict.home.bottomFoot}</p>
        </div>
      </section>
    </>
  );
}
