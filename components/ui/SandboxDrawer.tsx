'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, ArrowRight } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';
import { SandboxTab, useTreasurySession } from '@/components/providers/TreasurySessionProvider';
import { FxSavingsCalculator } from '@/components/modules/FxSavingsCalculator';
import { VirtualCardPolicySandbox } from '@/components/modules/VirtualCardPolicySandbox';
import { MultiEntityExposureConsole } from '@/components/modules/MultiEntityExposureConsole';

export function SandboxDrawer({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const { sandboxOpen, sandboxTab, setSandboxTab, closeSandbox } = useTreasurySession();

  useEffect(() => {
    if (!sandboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSandbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sandboxOpen, closeSandbox]);

  if (!sandboxOpen) return null;

  const tabs: ReadonlyArray<{ id: SandboxTab; label: string }> = [
    { id: 'fx', label: isId ? 'Kalkulator FX' : 'FX Comparator' },
    { id: 'card', label: isId ? 'Kebijakan Kartu 3D' : '3D Card Policy' },
    { id: 'exposure', label: isId ? 'Stres Kurs Multi-Entitas' : 'Multi-Entity FX Stress' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isId ? 'Sandbox Interaktif Meridian' : 'Meridian Live Interactive Sandbox'}
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0F17]/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSandbox();
      }}
    >
      <div className="flex h-full w-full max-w-[680px] flex-col border-l border-[#E2E8F0] bg-[#FFFFFF] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div>
            <p className="font-display text-[16px] font-bold text-[#0B0F17]">
              {isId ? 'Sandbox Interaktif Tanpa Registrasi' : 'Ungated Interactive Sandbox'}
            </p>
            <p className="text-[12px] text-[#5A6475]">
              {isId
                ? 'Uji perhitungan FX, aturan kartu korporat, dan stres kurs grup secara langsung.'
                : 'Test fixed-point FX math, deterministic card rules, and multi-entity FX stress live.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeSandbox}
            aria-label={isId ? 'Tutup sandbox' : 'Close live sandbox'}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[6px] border border-[#E2E8F0] text-[#0B0F17] hover:bg-[#F7F8FA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="border-b border-[#E2E8F0] bg-[#F7F8FA] px-5 py-2.5">
          <div role="tablist" className="grid grid-cols-3 gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={sandboxTab === tab.id}
                onClick={() => setSandboxTab(tab.id)}
                className={`h-[34px] rounded-[4px] px-2 text-[12px] font-semibold transition-colors whitespace-nowrap truncate ${
                  sandboxTab === tab.id
                    ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                    : 'text-[#5A6475] hover:text-[#0B0F17]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Sandbox Pane */}
        <div className="flex-1 overflow-y-auto p-5">
          {sandboxTab === 'fx' && (
            <FxSavingsCalculator locale={locale} compact onApplied={closeSandbox} />
          )}
          {sandboxTab === 'card' && <VirtualCardPolicySandbox locale={locale} compact />}
          {sandboxTab === 'exposure' && <MultiEntityExposureConsole locale={locale} compact />}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F7F8FA] px-5 py-3.5">
          <span className="text-[12px] text-[#3F4756]">
            {isId ? 'Siap membuka akun entitas resmi?' : 'Ready to configure your legal entities?'}
          </span>
          <Link
            href={`/${locale}/onboarding`}
            onClick={closeSandbox}
            className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF] whitespace-nowrap"
          >
            <span>{isId ? 'Buka Akun Korporat' : 'Open Real Account'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
