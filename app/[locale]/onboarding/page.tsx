import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { KybProgressiveEngine } from '@/components/modules/KybProgressiveEngine';
import { CustodyDisclosureBanner } from '@/components/trust/CustodyDisclosureBanner';

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  return (
    <section className="min-h-[calc(100vh-56px)] bg-[#F7F8FA] py-10">
      <div className="mx-auto max-w-[1160px] space-y-6 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-ledger text-[12px] font-semibold text-[#047857]">
            {isId ? 'Uji Kelayakan KYB 4 Langkah · ~2 Menit' : '4-Step Deterministic KYB Readiness · ~2 Minutes'}
          </p>
          <h1 className="mt-1 font-display text-[28px] font-bold tracking-[-0.02em] text-[#0B0F17]">
            {isId
              ? 'Konfigurasi Akun Korporat & Checklist Dokumen KYB'
              : 'Configure Your Business Treasury Account & KYB Checklist'}
          </h1>
        </div>

        <Suspense fallback={<div className="h-[460px] rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]" />}>
          <KybProgressiveEngine locale={locale} />
        </Suspense>

        <CustodyDisclosureBanner locale={locale} variant="compact" />
      </div>
    </section>
  );
}
