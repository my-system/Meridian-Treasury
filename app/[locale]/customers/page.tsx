import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { CustomersArchiveClient } from '@/components/customers/CustomersArchiveClient';

export default async function CustomersIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Studi Kasus CFO' : 'Customers', path: `/${locale}/customers` },
  ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    breadcrumbs,
  });

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-ledger text-[12px] font-semibold text-[#047857]">
                {isId ? 'Arsip Model ROI Tim Keuangan APAC & Global' : 'Illustrative CFO ROI Audit Archive'}
              </p>
              <h1 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
                {isId
                  ? 'Audit Sebelum & Sesudah di Koridor SG, Indonesia, AS & Eropa.'
                  : 'Before-and-After Financial Audits Across APAC & Global Corridors.'}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Setiap studi kasus ilustratif merinci spread FX, hasil MMF, pemetaan ERP (NetSuite, Xero, Accurate Online), serta jadwal migrasi paralel.'
                  : 'Inspect quantified FX spread reduction, modeled MMF yield, ERP close velocity, and parallel-run cutover timelines across six industry fixtures.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-4 lg:col-span-5">
              <div>
                <p className="font-ledger text-[20px] font-bold text-[#047857]">-86.4%</p>
                <p className="text-[11px] text-[#5A6475]">{isId ? 'Rata-rata Biaya FX' : 'Modeled FX Cost'}</p>
              </div>
              <div>
                <p className="font-ledger text-[20px] font-bold text-[#0B0F17]">4.5d</p>
                <p className="text-[11px] text-[#5A6475]">{isId ? 'Lebih Cepat Tutup Buku' : 'Faster ERP Close'}</p>
              </div>
              <div>
                <p className="font-ledger text-[20px] font-bold text-[#1D4ED8]">+33d</p>
                <p className="text-[11px] text-[#5A6475]">{isId ? 'Ekstensi Runway' : 'Runway Added'}</p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <CustomersArchiveClient locale={locale} />
          </div>
        </div>
      </section>

      <section className="bg-[#0B0F17] py-14 text-center text-[#F8FAFC]">
        <div className="mx-auto max-w-[740px] px-4">
          <h2 className="font-display text-[26px] font-bold">
            {isId
              ? 'Modelkan Penghematan FX & Imbal Hasil Entitas Anda Sendiri.'
              : 'Model Your Own Multi-Currency FX & Treasury ROI.'}
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/fx-payments`}
              className="inline-flex h-[44px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
            >
              <span>{isId ? 'Buka Kalkulator FX' : 'Open FX Comparator'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={`/${locale}/onboarding`}
              className="inline-flex h-[44px] items-center rounded-[6px] border border-white/25 px-5 text-[13px] font-semibold text-[#F8FAFC] hover:bg-white/10"
            >
              {isId ? 'Cek Kelayakan KYB' : 'Check KYB Eligibility'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
