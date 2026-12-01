import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { CASE_STUDIES, getCaseStudyBySlug } from '@/lib/data/customers';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { PrintMemoButton } from '@/components/customers/PrintMemoButton';

export function generateStaticParams() {
  const locales = ['en', 'id'];
  return locales.flatMap((locale) => CASE_STUDIES.map((c) => ({ locale, slug: c.slug })));
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const cs = getCaseStudyBySlug(slug);
  if (!cs) notFound();

  const isId = locale === 'id';
  const related = CASE_STUDIES.filter((c) => c.slug !== cs.slug).slice(0, 2);

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Studi Kasus' : 'Customers', path: `/${locale}/customers` },
    { name: cs.companyName.split(' (')[0], path: `/${locale}/customers/${cs.slug}` },
  ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    breadcrumbs,
  });

  const replicateHref =
    cs.replicateParams.mode === 'treasury'
      ? `/${locale}/treasury`
      : `/${locale}/fx-payments`;

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      {/* 1. Case Study Hero & Metadata Dossier */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-12">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {cs.companyName}
            </p>
            <h1 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[#0B0F17]">
              {cs.headline[locale]}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">{cs.summary[locale]}</p>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-5">
              {cs.kpis.map((k) => (
                <div key={k.value}>
                  <p className="font-ledger text-[24px] font-bold text-[#047857]">{k.value}</p>
                  <p className="text-[12px] text-[#5A6475]">{k.label[locale]}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <PrintMemoButton locale={locale} />
            </div>
          </div>

          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6 lg:col-span-5">
            <p className="font-ledger text-[11px] font-semibold uppercase tracking-wider text-[#5A6475]">
              {isId ? 'Metadata Entitas & Migrasi' : 'Executive Audit Dossier Metadata'}
            </p>
            <dl className="mt-4 divide-y divide-[#E2E8F0] text-[13px]">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A6475]">{isId ? 'Entitas Hukum' : 'Legal Entities'}</dt>
                <dd className="text-right font-medium text-[#0B0F17]">{cs.entities}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A6475]">{isId ? 'Koridor Aktif' : 'Active Corridors'}</dt>
                <dd className="font-ledger font-semibold text-[#1D4ED8]">{cs.corridors}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A6475]">ERP / Tax Stack</dt>
                <dd className="text-right font-medium text-[#0B0F17]">{cs.erpStack}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A6475]">{isId ? 'Durasi Migrasi' : 'Parallel Cutover'}</dt>
                <dd className="font-ledger font-semibold text-[#047857]">{cs.cutoverWindow}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 2. Before vs. After Financial Audit Ledger */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-[22px] font-bold text-[#0B0F17]">
            {isId ? 'Tabel Audit Keuangan: Sebelum vs. Sesudah Migrasi' : 'Before vs. After Financial Audit Ledger'}
          </h2>
          <div className="mt-5 overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
                <tr>
                  <th className="px-6 py-3">{isId ? 'Dimensi Keuangan' : 'Financial Metric'}</th>
                  <th className="px-4 py-3 text-[#B53E00]">{isId ? 'Sebelum (Bank Lama)' : 'Before (Legacy Stack)'}</th>
                  <th className="px-4 py-3 text-[#047857]">{isId ? 'Sesudah (Meridian)' : 'After (Meridian OS)'}</th>
                  <th className="px-6 py-3 text-right">{isId ? 'Modul' : 'Module'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {cs.auditRows[locale].map((r) => (
                  <tr key={r.metric}>
                    <td className="px-6 py-3.5 font-semibold text-[#0B0F17]">{r.metric}</td>
                    <td className="px-4 py-3.5 font-ledger text-[12px] text-[#5A6475]">{r.before}</td>
                    <td className="px-4 py-3.5 font-ledger text-[12px] font-semibold text-[#047857]">{r.after}</td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/${locale}/products/${r.productSlug}`}
                        className="text-[12px] font-semibold text-[#1D4ED8] hover:underline"
                      >
                        {isId ? 'Lihat →' : 'Inspect →'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Migration & Governance Narrative + Sticky Sidebar */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-8 lg:col-span-8">
            <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0]">
              <img
                src={cs.contextImageSrc}
                alt={cs.contextImageAlt}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div>
              <h3 className="font-display text-[19px] font-bold text-[#0B0F17]">
                {isId ? '01. Hambatan Operasional Awal' : '01. The Operational Bottleneck'}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#3F4756]">{cs.narrative[locale].bottleneck}</p>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-bold text-[#0B0F17]">
                {isId ? '02. Uji Tuntas Kustodi & Kepatuhan' : '02. Custody & Compliance Due Diligence'}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#3F4756]">
                {cs.narrative[locale].custodyDiligence}
              </p>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-bold text-[#0B0F17]">
                {isId ? '03. Migrasi Paralel Tanpa Gangguan' : '03. Zero-Downtime Parallel Cutover'}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#3F4756]">{cs.narrative[locale].cutover}</p>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-bold text-[#0B0F17]">
                {isId ? '04. Hasil Keuangan Terukur' : '04. Audited Financial Outcome'}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#3F4756]">{cs.narrative[locale].outcome}</p>
            </div>
          </div>

          {/* Sticky Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6">
              <div className="flex items-center gap-3">
                <img
                  src={cs.portraitSrc}
                  alt={cs.executiveName}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border border-[#E2E8F0] object-cover object-top"
                />
                <div>
                  <p className="text-[14px] font-bold text-[#0B0F17]">{cs.executiveName}</p>
                  <p className="text-[12px] text-[#5A6475]">{cs.executiveRole[locale]}</p>
                </div>
              </div>
              <blockquote className="mt-4 text-[14px] leading-relaxed text-[#3F4756]">
                “{cs.quote[locale]}”
              </blockquote>

              <div className="no-print mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5">
                <Link
                  href={replicateHref}
                  className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
                >
                  <span>{isId ? 'Replikasi Skenario di Simulator' : 'Replicate This Scenario'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={`/${locale}/onboarding?ref=case-${cs.slug}`}
                  className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
                >
                  <span>{isId ? 'Cek Kelayakan Entitas Anda' : 'Check Your Entity Eligibility'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 4. Peer Case Studies */}
      <section className="no-print bg-[#F7F8FA] py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
            {isId ? 'Studi Kasus Terkait' : 'Peer Finance Case Studies'}
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/${locale}/customers/${r.slug}`}
                className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 hover:border-[#1D4ED8]"
              >
                <div>
                  <p className="font-ledger text-[11px] text-[#5A6475]">
                    {r.corridors} · {r.erpStack}
                  </p>
                  <h3 className="mt-2 font-display text-[17px] font-bold text-[#0B0F17]">{r.headline[locale]}</h3>
                  <p className="mt-1.5 text-[13px] text-[#3F4756]">{r.summary[locale]}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D4ED8]">
                  <span>{isId ? 'Baca audit' : 'Read audit'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
