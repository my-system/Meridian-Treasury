import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { ProductsCatalogClient } from '@/components/products/ProductsCatalogClient';
import { CustodyDisclosureBanner } from '@/components/trust/CustodyDisclosureBanner';

export default async function ProductsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Produk' : 'Products', path: `/${locale}/products` },
  ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeSoftwareApp: true,
    breadcrumbs,
  });

  const comparisonRows = [
    {
      dim: isId ? 'Rekening & Akses Portal' : 'Portals & Entity Login',
      legacy: isId ? '3–4 portal bank terpisah + token fisik' : '3–4 siloed bank portals + hardware tokens',
      meridian: isId ? '1 buku besar multi-entitas (SG, ID, US, EU)' : '1 unified multi-entity ledger (SG, ID, US, EU)',
    },
    {
      dim: isId ? 'Biaya Konversi FX' : 'Cross-Border FX Markup',
      legacy: '150–400 bps hidden TT spread + $60 wire/lifting',
      meridian: '25–45 bps major · 35–55 bps IDR · $0 local rail',
    },
    {
      dim: isId ? 'Imbal Hasil Kas Menganggur' : 'Idle Cash Yield',
      legacy: '0.01%–0.25% commercial checking',
      meridian: 'Up to 3.95% indicative net USD MMF (variable)',
    },
    {
      dim: isId ? 'Belanja Kartu Non-USD' : 'Non-USD Card Spend',
      legacy: '300 bps foreign transaction markup',
      meridian: '0 bps from matching native currency wallet',
    },
    {
      dim: isId ? 'Tutup Buku & Pajak' : 'ERP & Tax Close',
      legacy: isId ? 'Unggah CSV manual setiap bulan' : 'Manual monthly CSV & FX gain/loss journals',
      meridian: 'Two-way NetSuite, Xero, QBO, Accurate & Coretax',
    },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-ledger text-[12px] font-semibold text-[#047857]">
                {isId ? 'Sistem Operasi Treasuri Korporat' : 'Unified Corporate Treasury OS'}
              </p>
              <h1 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
                {isId
                  ? 'Enam Modul Keuangan Institusional untuk Tim Lintas Negara.'
                  : 'Six Institutional Modules Built for Cross-Border Finance Teams.'}
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Filter kapabilitas berdasarkan peran Anda—mulai dari rekening lokal 7 mata uang, eksekusi FX 25 bps, hingga kontrol belanja dan sinkronisasi Accurate Online.'
                  : 'Filter capabilities by finance role—from 7-currency local receiving and 25 bps FX execution to programmable cards and two-way ERP reconciliation.'}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA]">
                <img
                  src="/assets/aistudio/Three_metal_cards_on_surface_812631b6_56ec313c.jpg"
                  alt="Three brushed metal corporate cards arranged on architectural stone surface"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-10">
            <ProductsCatalogClient locale={locale} />
          </div>
        </div>
      </section>

      {/* Unified OS vs Fragmented Stack */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-[26px] font-bold tracking-[-0.02em] text-[#0B0F17]">
            {isId
              ? 'Satu Sistem Terpadu vs. Tumpukan Bank & Aplikasi Terpisah'
              : 'Unified Treasury OS vs. Fragmented Legacy Stack'}
          </h2>
          <div className="mt-6 overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
                <tr>
                  <th className="px-6 py-3.5">{isId ? 'Dimensi Operasional' : 'Operational Dimension'}</th>
                  <th className="px-4 py-3.5 text-[#B53E00]">
                    {isId ? 'Bank Konvensional + Broker + Excel' : 'Commercial Bank + FX Broker + Excel'}
                  </th>
                  <th className="px-6 py-3.5 text-[#047857]">Meridian Treasury OS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {comparisonRows.map((r) => (
                  <tr key={r.dim}>
                    <td className="px-6 py-3.5 font-semibold text-[#0B0F17]">{r.dim}</td>
                    <td className="px-4 py-3.5 text-[#5A6475]">{r.legacy}</td>
                    <td className="px-6 py-3.5 font-medium text-[#0B0F17]">{r.meridian}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ERP & Bottom CTA */}
      <section className="bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId
                  ? 'Siap Menyatukan Rekening, FX, Kartu & Pembukuan ERP?'
                  : 'Ready to Consolidate Accounts, FX, Cards & ERP Close?'}
              </h2>
              <p className="mt-1.5 text-[14px] text-[#3F4756]">
                {isId
                  ? 'Periksa kelayakan KYB dalam 2 menit untuk melihat paket dan daftar dokumen resmi.'
                  : 'Run our 2-minute KYB eligibility check to view your exact bps tier and document checklist.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href={`/${locale}/onboarding`}
                className="inline-flex h-[44px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
              >
                <span>{isId ? 'Cek Kelayakan KYB' : 'Start 2-Min KYB Check'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/pricing`}
                className="inline-flex h-[44px] items-center rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
              >
                {isId ? 'Lihat Jadwal Biaya' : 'View Fee Schedule'}
              </Link>
            </div>
          </div>

          <CustodyDisclosureBanner locale={locale} variant="compact" />
        </div>
      </section>
    </>
  );
}
