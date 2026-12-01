import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { PRODUCTS, getProductBySlug } from '@/lib/data/products';
import { getCaseStudyBySlug } from '@/lib/data/customers';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { FxSavingsCalculator } from '@/components/modules/FxSavingsCalculator';
import { TreasuryRunwaySimulator } from '@/components/modules/TreasuryRunwaySimulator';
import { VirtualCardPolicySandbox } from '@/components/modules/VirtualCardPolicySandbox';
import {
  ApprovalThresholdBuilder,
  ErpWebhookInspector,
  LocalClearingRailInspector,
} from '@/components/modules/ProductSubWorkbenches';

export function generateStaticParams() {
  const locales = ['en', 'id'];
  return locales.flatMap((locale) => PRODUCTS.map((p) => ({ locale, slug: p.slug })));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const product = getProductBySlug(slug);
  if (!product) notFound();

  const isId = locale === 'id';
  const relatedCase = getCaseStudyBySlug(product.relatedCaseSlug);
  const adjacentProducts = product.adjacentSlugs
    .map((s) => getProductBySlug(s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Produk' : 'Products', path: `/${locale}/products` },
    { name: product.title[locale], path: `/${locale}/products/${product.slug}` },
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

      {/* 1. Product Hero & SLA Strip */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-6">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              {product.slas[locale].join(' · ')}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
              {product.heroHeadline[locale]}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">
              {product.heroSubheadline[locale]}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/${locale}/onboarding?product=${product.slug}`}
                className="inline-flex h-[44px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
              >
                <span>
                  {isId ? `Aktifkan ${product.title[locale]}` : `Open Account for ${product.title[locale]}`}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/pricing`}
                className="inline-flex h-[44px] items-center rounded-[6px] border border-[#CBD5E1] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
              >
                {isId ? 'Lihat Jadwal Biaya' : 'Inspect Fee Schedule'}
              </Link>
            </div>

            <p className="font-ledger text-[11px] text-[#5A6475]">
              {isId ? 'Ketersediaan Yurisdiksi:' : 'Jurisdiction Availability:'} US · SG · ID · UK · AU · EU
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA]">
              <img
                src={product.imageSrc}
                alt={product.imageAlt}
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Embedded Slug-Matched Interactive Module */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {product.slug === 'global-fx-transfers' && <FxSavingsCalculator locale={locale} />}
          {product.slug === 'treasury-yield' && <TreasuryRunwaySimulator locale={locale} />}
          {product.slug === 'corporate-cards' && <VirtualCardPolicySandbox locale={locale} />}
          {product.slug === 'multi-currency-accounts' && <LocalClearingRailInspector locale={locale} />}
          {product.slug === 'spend-controls-approvals' && <ApprovalThresholdBuilder locale={locale} />}
          {product.slug === 'accounting-erp-api' && <ErpWebhookInspector locale={locale} />}
        </div>
      </section>

      {/* 3. Technical Specification & Cutoffs Ledger */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[24px] font-bold text-[#0B0F17]">
              {isId ? 'Spesifikasi Teknis & Batas Waktu Penyelesaian' : 'Technical Specifications & Settlement Cutoffs'}
            </h2>
            <Link
              href={`/${locale}/pricing`}
              className="text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              {isId ? 'Lihat struktur biaya lengkap →' : 'Full fee schedule →'}
            </Link>
          </div>

          <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0]">
            <dl className="divide-y divide-[#E2E8F0]">
              {product.specs[locale].map((row) => (
                <div
                  key={row.domain}
                  className="grid gap-2 px-5 py-4 sm:grid-cols-12 sm:items-center odd:bg-[#FFFFFF] even:bg-[#F7F8FA]"
                >
                  <dt className="text-[13px] font-semibold text-[#0B0F17] sm:col-span-4">{row.domain}</dt>
                  <dd className="font-ledger text-[13px] text-[#3F4756] sm:col-span-8">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 4. 3-Stage Operational Workflow Rail */}
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {product.workflow[locale].map((w) => (
              <div key={w.step} className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
                <span className="font-ledger text-[12px] font-bold text-[#1D4ED8]">{w.step}.</span>
                <h3 className="mt-2 font-display text-[16px] font-bold text-[#0B0F17]">{w.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#3F4756]">{w.detail}</p>
              </div>
            ))}
          </div>

          {/* 5. Product-Specific Regulatory & Risk Boundary Box */}
          <div className="mt-10 rounded-[8px] border border-[#E2E8F0] bg-[#FEF7E6] p-4 text-[12px] leading-relaxed text-[#8F5600]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                {product.riskDisclosure[locale]}{' '}
                <Link href={`/${locale}/security`} className="font-semibold underline">
                  {isId ? 'Pelajari arsitektur kustodi & kepatuhan.' : 'Review full custody & regulatory documentation.'}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Related Case Study & Adjacent Modules */}
      <section className="bg-[#F7F8FA] py-14">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {relatedCase && (
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-6">
              <p className="font-ledger text-[11px] font-semibold text-[#047857]">
                {isId ? 'Studi Kasus Terkait' : 'Related CFO ROI Audit'}
              </p>
              <h3 className="mt-2 font-display text-[19px] font-bold text-[#0B0F17]">
                {relatedCase.headline[locale]}
              </h3>
              <p className="mt-2 text-[13px] text-[#3F4756]">{relatedCase.summary[locale]}</p>
              <Link
                href={`/${locale}/customers/${relatedCase.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8]"
              >
                <span>{isId ? 'Baca audit sebelum & sesudah' : 'Read before-and-after financial audit'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {adjacentProducts.map((adj) => (
              <Link
                key={adj.slug}
                href={`/${locale}/products/${adj.slug}`}
                className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 hover:border-[#1D4ED8]"
              >
                <div>
                  <p className="font-ledger text-[11px] text-[#5A6475]">{adj.slaBadge}</p>
                  <h3 className="mt-1.5 font-display text-[16px] font-bold text-[#0B0F17]">
                    {adj.title[locale]}
                  </h3>
                  <p className="mt-1.5 text-[12px] text-[#3F4756]">{adj.shortDesc[locale]}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D4ED8]">
                  <span>{isId ? 'Buka modul' : 'Explore'}</span>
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
