import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { PricingTcoSection } from '@/components/modules/PricingTcoEstimator';

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Harga & Jadwal Biaya' : 'Pricing', path: `/${locale}/pricing` },
  ];

  const faqs = isId
    ? [
        {
          question: 'Apakah Meridian mengenakan biaya tambahan FX akhir pekan (weekend surcharge)?',
          answer:
            'Tidak. Meridian menerapkan 0 bps biaya tambahan akhir pekan di seluruh paket Growth, Scale, maupun Enterprise Treasury.',
        },
        {
          question: 'Apakah ada saldo minimum atau penalti fall-below di paket Growth?',
          answer:
            'Tidak ada biaya pembukaan akun, tidak ada saldo minimum wajib, dan tidak ada penalti fall-below pada paket Growth ($0/bulan).',
        },
        {
          question: 'Bagaimana biaya kartu korporat saat berbelanja dalam mata uang asing?',
          answer:
            'Belanja yang didebit dari dompet mata uang yang sama (mis. tagihan EUR dari dompet EUR) dikenakan 0 bps FX. Jika otomatis dikonversi dari USD, dikenakan spread transparan 35 bps.',
        },
      ]
    : [
        {
          question: 'Does Meridian charge a weekend or out-of-hours FX surcharge?',
          answer:
            'No. Meridian applies a 0 bps weekend FX surcharge across Growth, Scale, and Enterprise Treasury plans.',
        },
        {
          question: 'Are there account opening fees, minimum balances, or fall-below penalties?',
          answer:
            'Growth ($0/month) carries $0 opening fees, $0 minimum deposit requirements, and zero fall-below penalties.',
        },
        {
          question: 'How are foreign-currency corporate card transactions priced?',
          answer:
            'Card spend settled from a matching currency wallet (e.g., EUR spend from your EUR wallet) incurs 0 bps FX. Automatic fallback conversion from USD applies a flat 35 bps transparent spread.',
        },
      ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeFinancialService: true,
    breadcrumbs,
    faqs,
  });

  const feeSchedule = [
    { item: isId ? 'Kliring Lokal (120+ Negara)' : 'Local Clearing Rails (120+ Markets)', growth: '$0.00', scale: '$0.00', ent: '$0.00' },
    { item: 'Inbound Local Wire / ACH / FAST / BI-FAST', growth: '$0.00', scale: '$0.00', ent: '$0.00' },
    { item: 'SWIFT SHA / SWIFT OUR (+ Instant MT-103)', growth: '$10 / $15', scale: '$10 / $15', ent: '$10 / $15' },
    { item: isId ? 'Spread FX Mata Uang Utama' : 'Major Corridor FX Markup', growth: '45 bps', scale: '35 bps', ent: '25 bps' },
    { item: isId ? 'Spread FX Koridor IDR' : 'IDR Corridor FX Markup', growth: '55 bps', scale: '45 bps', ent: '35 bps' },
    { item: isId ? 'Belanja Kartu dari Dompet Asli' : 'Corporate Card (Native Currency Wallet)', growth: '0 bps', scale: '0 bps', ent: '0 bps' },
    { item: isId ? 'Belanja Kartu Auto-FX Fallback' : 'Corporate Card (Auto-FX Fallback)', growth: '35 bps', scale: '35 bps', ent: '35 bps' },
    { item: isId ? 'Biaya Manajemen Treasuri (AUM)' : 'Treasury Advisory Fee (by AUM)', growth: '35 bps', scale: '25 bps ($1M+)', ent: '15 bps ($10M+)' },
    { item: isId ? 'Penarikan Cepat MMF Hari Sama' : 'Instant Same-Day MMF Redemption', growth: '0.15%', scale: '$0.00', ent: '$0.00' },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {isId ? '$0 Biaya Pembukaan · Tanpa Penalti Saldo Minimum' : '$0 Opening Fee · Zero Minimum Balance on Growth'}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#0B0F17]">
              {isId
                ? 'Harga Treasuri Institusional. Tanpa Selisih Kurs Tersembunyi.'
                : 'Institutional Treasury Pricing. Zero Hidden FX Markups.'}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Setiap tarif basis poin, biaya jalur kawat, dan biaya manajemen treasuri dipublikasikan terbuka sebelum Anda mengajukan KYB.'
                : 'Every basis-point spread, rail fee, and treasury advisory tier is published upfront—never gated behind sales calls.'}
            </p>
          </div>

          <div className="mt-10">
            <PricingTcoSection locale={locale} />
          </div>
        </div>
      </section>

      {/* Line-Item Fee Ledger */}
      <section id="fx-schedule" className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[24px] font-bold text-[#0B0F17]">
                {isId ? 'Jadwal Biaya FX, Kliring, Kartu & Treasuri' : 'Complete Line-Item FX, Rail, Card & Treasury Schedule'}
              </h2>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Semua angka dalam tabular monospace untuk memudahkan audit komite pengadaan.'
                  : 'Structured for direct CFO and procurement comparison against legacy commercial banks.'}
              </p>
            </div>
            <Link
              href={`/${locale}/fx-payments`}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D4ED8]"
            >
              <span>{isId ? 'Uji koridor di kalkulator FX' : 'Run custom corridor in FX Comparator'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
                <tr>
                  <th className="px-6 py-3.5">{isId ? 'Komponen Transaksi' : 'Fee Line Item'}</th>
                  <th className="px-4 py-3.5 text-right">Growth</th>
                  <th className="px-4 py-3.5 text-right text-[#1D4ED8]">Scale</th>
                  <th className="px-6 py-3.5 text-right text-[#047857]">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {feeSchedule.map((row) => (
                  <tr key={row.item} className="hover:bg-[#F7F8FA]">
                    <td className="px-6 py-3.5 font-medium text-[#0B0F17]">{row.item}</td>
                    <td className="px-4 py-3.5 text-right font-ledger text-[#3F4756]">{row.growth}</td>
                    <td className="px-4 py-3.5 text-right font-ledger font-semibold text-[#0B0F17]">{row.scale}</td>
                    <td className="px-6 py-3.5 text-right font-ledger font-bold text-[#047857]">{row.ent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6">
          <h2 className="font-display text-[24px] font-bold text-[#0B0F17]">
            {isId ? 'Pertanyaan Seputar Biaya & Penagihan' : 'Pricing & Fee Schedule FAQ'}
          </h2>
          <div className="mt-6 space-y-4">
            {faqs.map((f) => (
              <div key={f.question} className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
                <h3 className="text-[15px] font-semibold text-[#0B0F17]">{f.question}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
