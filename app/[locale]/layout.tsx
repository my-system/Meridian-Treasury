import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DICTIONARIES, Locale, isValidLocale } from '@/lib/i18n/dictionaries';
import { TreasurySessionProvider } from '@/components/providers/TreasurySessionProvider';
import { SiteHeader } from '@/components/nav/SiteHeader';
import { SiteFooter } from '@/components/nav/SiteFooter';
import { MobileStickyBar } from '@/components/nav/MobileStickyBar';
import { SandboxDrawer } from '@/components/ui/SandboxDrawer';

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'id' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isValidLocale(locale) ? locale : 'en';
  const dict = DICTIONARIES[loc];

  return {
    title: {
      default: `${dict.brandName} — ${loc === 'id' ? 'Treasuri Multi-Mata Uang & FX Interbank' : 'Multi-Currency Business Treasury & Interbank FX'}`,
      template: `%s | ${dict.brandName}`,
    },
    description: dict.home.heroSubtitle,
    alternates: {
      canonical: `/${loc}`,
      languages: {
        en: '/en',
        id: '/id',
        'x-default': '/en',
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  return (
    <TreasurySessionProvider>
      <div className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#0B0F17]">
        <Suspense fallback={<div className="h-[72px] border-b border-[#E2E8F0] bg-[#FFFFFF]" />}>
          <SiteHeader locale={locale} />
        </Suspense>
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} />
        <MobileStickyBar locale={locale} />
        <SandboxDrawer locale={locale} />
      </div>
    </TreasurySessionProvider>
  );
}
