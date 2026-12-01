'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
import { DICTIONARIES, Locale } from '@/lib/i18n/dictionaries';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';
import { FxSavingsCalculator } from '@/components/modules/FxSavingsCalculator';
import { TreasuryRunwaySimulator } from '@/components/modules/TreasuryRunwaySimulator';

export function HeroCtaRow({ locale }: { locale: Locale }) {
  const dict = DICTIONARIES[locale];
  const { openSandbox } = useTreasurySession();
  const isId = locale === 'id';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/${locale}/onboarding`}
          className="inline-flex h-[46px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-5 text-[14px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
        >
          <span>{dict.home.ctaPrimary}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={() => openSandbox('fx')}
          className="inline-flex h-[46px] items-center rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-5 text-[14px] font-semibold text-[#0B0F17] transition-colors hover:bg-[#F7F8FA] whitespace-nowrap"
        >
          {dict.home.ctaSecondary}
        </button>
      </div>
      <div>
        <Link
          href={`/${locale}/showcase`}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:text-[#1E40AF]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isId
              ? 'Tonton Motion Graphic Showcase (48 dtk · Audio VO Aktif)'
              : 'Watch Interactive Motion Showcase (48s · Built-In VO)'}
          </span>
        </Link>
      </div>
    </div>
  );
}

export function BottomCtaButtons({ locale }: { locale: Locale }) {
  const dict = DICTIONARIES[locale];
  const { openSandbox } = useTreasurySession();

  return (
    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
      <Link
        href={`/${locale}/onboarding`}
        className="inline-flex h-[46px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-6 text-[14px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
      >
        <span>{dict.home.bottomCtaPrimary}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={() => openSandbox('fx')}
        className="inline-flex h-[46px] items-center rounded-[6px] border border-white/25 bg-white/5 px-6 text-[14px] font-semibold text-[#F8FAFC] transition-colors hover:bg-white/10 whitespace-nowrap"
      >
        {dict.home.bottomCtaSecondary}
      </button>
    </div>
  );
}

export function HeroQuickRoiFrame({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [tab, setTab] = useState<'fx' | 'yield'>('fx');

  return (
    <div className="w-full min-w-0 rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-2 sm:p-2.5">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5 sm:px-1">
        <div role="tablist" className="grid w-full grid-cols-2 gap-1 rounded-[6px] bg-[#EEF1F6] p-1 sm:w-auto">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fx'}
            onClick={() => setTab('fx')}
            className={`h-[32px] rounded-[4px] px-2 text-[11px] font-semibold transition-colors whitespace-nowrap sm:px-3 sm:text-[12px] ${
              tab === 'fx' ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475] hover:text-[#0B0F17]'
            }`}
          >
            {isId ? 'Hemat Spread FX' : 'FX Spread Savings'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'yield'}
            onClick={() => setTab('yield')}
            className={`h-[32px] rounded-[4px] px-2 text-[11px] font-semibold transition-colors whitespace-nowrap sm:px-3 sm:text-[12px] ${
              tab === 'yield' ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475] hover:text-[#0B0F17]'
            }`}
          >
            {isId ? 'Yield Treasuri' : 'Treasury Yield'}
          </button>
        </div>
        <span className="hidden font-ledger text-[11px] text-[#5A6475] sm:inline">
          Nov 30, 2026
        </span>
      </div>

      {tab === 'fx' ? (
        <FxSavingsCalculator locale={locale} compact />
      ) : (
        <TreasuryRunwaySimulator locale={locale} compact />
      )}
    </div>
  );
}
