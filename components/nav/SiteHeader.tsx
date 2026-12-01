'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
  Globe,
  CreditCard,
  Landmark,
  Shield,
  ArrowLeftRight,
  Database,
} from 'lucide-react';
import { DICTIONARIES, Locale } from '@/lib/i18n/dictionaries';
import { PRODUCTS, ProductSlug } from '@/lib/data/products';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

const PRODUCT_ICONS: Record<ProductSlug, React.ReactNode> = {
  'multi-currency-accounts': <Landmark className="h-4 w-4 text-[#1D4ED8]" />,
  'global-fx-transfers': <ArrowLeftRight className="h-4 w-4 text-[#1D4ED8]" />,
  'corporate-cards': <CreditCard className="h-4 w-4 text-[#1D4ED8]" />,
  'treasury-yield': <Globe className="h-4 w-4 text-[#047857]" />,
  'spend-controls-approvals': <Shield className="h-4 w-4 text-[#1D4ED8]" />,
  'accounting-erp-api': <Database className="h-4 w-4 text-[#1D4ED8]" />,
};

const LIVE_TICKER = [
  { pair: 'USD / IDR', rate: '18,390.00' },
  { pair: 'USD / SGD', rate: '1.2850' },
  { pair: 'EUR / USD', rate: '1.1000' },
  { pair: 'USD / JPY', rate: '159.51' },
];

export function SiteHeader({ locale }: { locale: Locale }) {
  const dict = DICTIONARIES[locale];
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { openSandbox } = useTreasurySession();

  const [megaOpenPath, setMegaOpenPath] = useState<string | null>(null);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const megaOpen = megaOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;

  const setMegaOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setMegaOpenPath((prevPath) => {
      const current = prevPath === pathname;
      const next = typeof val === 'function' ? val(current) : val;
      return next ? pathname : null;
    });
  };

  const setMobileOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setMobileOpenPath((prevPath) => {
      const current = prevPath === pathname;
      const next = typeof val === 'function' ? val(current) : val;
      return next ? pathname : null;
    });
  };

  const isOnboarding = pathname.endsWith('/onboarding');

  const buildLocaleHref = (target: Locale) => {
    const segments = pathname.split('/');
    if (segments[1] === 'en' || segments[1] === 'id') {
      segments[1] = target;
    } else {
      segments.splice(1, 0, target);
    }
    const base = segments.join('/') || `/${target}`;
    const qs = searchParams.toString();
    return qs ? `${base}?${qs}` : base;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpenPath(null);
        setMobileOpenPath(null);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaOpenPath(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  if (isOnboarding) {
    return (
      <header className="sticky top-0 z-40 h-[56px] border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${locale}`}
            className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#0B0F17] whitespace-nowrap shrink-0"
          >
            {dict.brandName}
          </Link>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center rounded-[6px] border border-[#E2E8F0] bg-[#F7F8FA] p-0.5 text-[12px] font-medium">
              <Link
                href={buildLocaleHref('en')}
                className={`rounded-[4px] px-2 py-0.5 transition-colors ${
                  locale === 'en' ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475] hover:text-[#0B0F17]'
                }`}
              >
                EN
              </Link>
              <Link
                href={buildLocaleHref('id')}
                className={`rounded-[4px] px-2 py-0.5 transition-colors ${
                  locale === 'id' ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475] hover:text-[#0B0F17]'
                }`}
              >
                ID
              </Link>
            </div>
            <Link
              href={`/${locale}`}
              className="text-[13px] font-medium text-[#3F4756] hover:text-[#0B0F17] whitespace-nowrap shrink-0"
            >
              {locale === 'id' ? 'Kembali ke Beranda' : 'Exit to Site'}
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const navItems = [
    { label: dict.nav.treasury, href: `/${locale}/treasury` },
    { label: dict.nav.fxPayments, href: `/${locale}/fx-payments` },
    { label: dict.nav.pricing, href: `/${locale}/pricing` },
    { label: dict.nav.security, href: `/${locale}/security` },
    { label: dict.nav.customers, href: `/${locale}/customers` },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:gap-8 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href={`/${locale}`}
          className="font-display text-[18px] font-bold tracking-[-0.03em] text-[#0B0F17] whitespace-nowrap shrink-0"
        >
          {dict.brandName}
        </Link>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          <button
            type="button"
            aria-expanded={megaOpen}
            aria-controls="products-mega-menu"
            onClick={() => setMegaOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              pathname.includes('/products') || megaOpen
                ? 'text-[#1D4ED8]'
                : 'text-[#3F4756] hover:text-[#0B0F17]'
            }`}
          >
            <span>{dict.nav.products}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#1D4ED8] underline decoration-[#1D4ED8] decoration-2 underline-offset-8'
                    : 'text-[#3F4756] hover:text-[#0B0F17]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Locale Toggle + Live Sandbox + Primary CTA */}
        <div className="hidden items-center gap-2.5 lg:flex shrink-0">
          <div
            role="group"
            aria-label={locale === 'id' ? 'Pilih Bahasa' : 'Select Language'}
            className="flex items-center rounded-[6px] border border-[#E2E8F0] bg-[#F7F8FA] p-0.5 text-[12px] font-medium"
          >
            <Link
              href={buildLocaleHref('en')}
              aria-current={locale === 'en' ? 'page' : undefined}
              className={`rounded-[4px] px-2 py-1 transition-colors whitespace-nowrap ${
                locale === 'en'
                  ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                  : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              EN
            </Link>
            <Link
              href={buildLocaleHref('id')}
              aria-current={locale === 'id' ? 'page' : undefined}
              className={`rounded-[4px] px-2 py-1 transition-colors whitespace-nowrap ${
                locale === 'id'
                  ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                  : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              ID
            </Link>
          </div>

          <button
            type="button"
            onClick={() => openSandbox('fx')}
            className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[13px] font-semibold text-[#0B0F17] transition-colors hover:bg-[#F7F8FA] whitespace-nowrap shrink-0"
          >
            {dict.nav.liveSandbox}
          </button>

          <Link
            href={`/${locale}/onboarding`}
            className="inline-flex h-[40px] items-center justify-center rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
          >
            {dict.nav.openAccount}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex items-center rounded-[6px] border border-[#E2E8F0] bg-[#F7F8FA] p-0.5 text-[12px] font-medium">
            <Link
              href={buildLocaleHref('en')}
              className={`rounded-[4px] px-2 py-1 ${
                locale === 'en' ? 'bg-[#FFFFFF] text-[#0B0F17]' : 'text-[#5A6475]'
              }`}
            >
              EN
            </Link>
            <Link
              href={buildLocaleHref('id')}
              className={`rounded-[4px] px-2 py-1 ${
                locale === 'id' ? 'bg-[#FFFFFF] text-[#0B0F17]' : 'text-[#5A6475]'
              }`}
            >
              ID
            </Link>
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0B0F17]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Structured 3-Column Desktop Mega-Menu */}
      {megaOpen && (
        <div
          id="products-mega-menu"
          className="hidden border-t border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_12px_32px_-8px_rgba(11,15,23,0.10)] lg:block"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-12 gap-8 px-8 py-7">
            {/* Column 1: Core Products (5 cols) */}
            <div className="col-span-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] font-semibold text-[#5A6475]">{dict.megaMenu.coreProducts}</p>
                <Link
                  href={`/${locale}/products`}
                  onClick={() => setMegaOpen(false)}
                  className="text-[12px] font-medium text-[#1D4ED8] hover:text-[#1E40AF]"
                >
                  {locale === 'id' ? 'Lihat semua (6)' : 'View all (6)'}
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PRODUCTS.map((prod) => (
                  <Link
                    key={prod.slug}
                    href={`/${locale}/products/${prod.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="group flex items-start gap-3 rounded-[8px] p-2.5 transition-colors hover:bg-[#F7F8FA]"
                  >
                    <div className="mt-0.5 shrink-0">{PRODUCT_ICONS[prod.slug]}</div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-semibold text-[#0B0F17] group-hover:text-[#1D4ED8]">
                          {prod.title[locale]}
                        </span>
                        <span className="font-ledger text-[11px] text-[#5A6475]">{prod.slaBadge}</span>
                      </div>
                      <p className="line-clamp-1 text-[12px] text-[#3F4756]">{prod.shortDesc[locale]}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 2: By Use Case (3 cols) */}
            <div className="col-span-3 border-l border-[#E2E8F0] pl-6">
              <p className="mb-3 text-[12px] font-semibold text-[#5A6475]">{dict.megaMenu.byUseCase}</p>
              <div className="space-y-3">
                {dict.megaMenu.useCases.map((uc) => (
                  <Link
                    key={uc.title}
                    href={`/${locale}${uc.href}`}
                    onClick={() => setMegaOpen(false)}
                    className="block rounded-[6px] p-2 transition-colors hover:bg-[#F7F8FA]"
                  >
                    <p className="text-[13px] font-semibold text-[#0B0F17]">{uc.title}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-[#3F4756]">{uc.subtitle}</p>
                  </Link>
                ))}
                <Link
                  href={`/${locale}/showcase`}
                  onClick={() => setMegaOpen(false)}
                  className="block rounded-[6px] border border-[#E2E8F0] bg-[#F7F8FA] p-2.5 transition-colors hover:border-[#1D4ED8]"
                >
                  <p className="text-[13px] font-semibold text-[#1D4ED8]">
                    {locale === 'id' ? 'Motion Graphic Showcase' : 'Motion Graphic Showcase'}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-[#3F4756]">
                    {locale === 'id'
                      ? 'Putar presentasi animasi 7 adegan (16:9 & 9:16).'
                      : 'Play the 7-scene interactive product showreel.'}
                  </p>
                </Link>
              </div>
            </div>

            {/* Column 3: Live Mid-Market FX Rate Ticker (4 cols) */}
            <div className="col-span-4 rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
              <p className="text-[12px] font-semibold text-[#0B0F17]">{dict.megaMenu.liveRatesTitle}</p>
              <p className="mt-0.5 font-ledger text-[11px] text-[#047857]">{dict.megaMenu.liveRatesBadge}</p>

              <div className="mt-4 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {LIVE_TICKER.map((row) => (
                  <div key={row.pair} className="flex items-center justify-between py-2.5 text-[13px]">
                    <span className="font-ledger font-medium text-[#3F4756]">{row.pair}</span>
                    <span className="font-ledger font-semibold text-[#0B0F17]">{row.rate}</span>
                  </div>
                ))}
              </div>

              <Link
                href={`/${locale}/fx-payments`}
                onClick={() => setMegaOpen(false)}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
              >
                <span>{dict.megaMenu.openFullComparator}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-5 lg:hidden">
          <nav aria-label="Mobile Navigation" className="space-y-4">
            <div className="space-y-1">
              <Link
                href={`/${locale}/products`}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-[15px] font-semibold text-[#0B0F17]"
              >
                {dict.nav.products}
              </Link>
              <div className="grid grid-cols-1 gap-1 pl-3">
                {PRODUCTS.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/${locale}/products/${p.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-[13px] text-[#3F4756]"
                  >
                    {p.title[locale]}
                  </Link>
                ))}
              </div>
            </div>
            <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-[15px] font-semibold text-[#0B0F17]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={`/${locale}/showcase`}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-[15px] font-semibold text-[#1D4ED8]"
              >
                {locale === 'id' ? 'Motion Graphic Showcase' : 'Motion Graphic Showcase'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
