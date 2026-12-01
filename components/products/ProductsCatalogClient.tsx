'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS, PersonaFilter, ProductSlug } from '@/lib/data/products';
import { Locale } from '@/lib/i18n/dictionaries';
import { SandboxTab, useTreasurySession } from '@/components/providers/TreasurySessionProvider';

const SANDBOX_MAP: Partial<Record<ProductSlug, SandboxTab>> = {
  'global-fx-transfers': 'fx',
  'corporate-cards': 'card',
  'treasury-yield': 'exposure',
  'multi-currency-accounts': 'exposure',
};

export function ProductsCatalogClient({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const { openSandbox } = useTreasurySession();
  const [filter, setFilter] = useState<PersonaFilter>('all');

  const filters: ReadonlyArray<{ id: PersonaFilter; label: string }> = [
    { id: 'all', label: isId ? 'Semua Kapabilitas (6)' : 'All Capabilities (6)' },
    { id: 'founders', label: isId ? 'Startup & Agensi' : 'Founders & Agencies' },
    { id: 'cfos', label: isId ? 'CFO & Treasuri' : 'CFOs & Treasury' },
    { id: 'trade', label: isId ? 'Ekspor / Impor FX' : 'Import / Export FX' },
    { id: 'auditors', label: isId ? 'Audit & ERP' : 'Auditors & ERP' },
  ];

  const visible =
    filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.personas.includes(filter));

  return (
    <div className="space-y-8">
      {/* Interactive Persona Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-1.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`h-[36px] rounded-[6px] px-3.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
              filter === f.id
                ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                : 'text-[#5A6475] hover:text-[#0B0F17]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 2-Column Deep Product Cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        {visible.map((prod) => {
          const sandboxTab = SANDBOX_MAP[prod.slug];
          return (
            <article
              key={prod.slug}
              className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 transition-colors hover:border-[#CBD5E1]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-[#5A6475]">
                  <span className="font-ledger font-semibold">{prod.indexLabel}.</span>
                  <span className="font-ledger font-medium text-[#047857]">{prod.slaBadge}</span>
                </div>
                <h2 className="mt-2 font-display text-[21px] font-bold text-[#0B0F17]">
                  {prod.title[locale]}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#3F4756]">
                  {prod.shortDesc[locale]}
                </p>

                <ul className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4 text-[13px] text-[#3F4756]">
                  {prod.bullets[locale].map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <Link
                  href={`/${locale}/products/${prod.slug}`}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
                >
                  <span>{isId ? 'Pelajari Spesifikasi Teknis' : 'Explore Product Specs'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {sandboxTab && (
                  <button
                    type="button"
                    onClick={() => openSandbox(sandboxTab)}
                    className="h-[34px] rounded-[6px] border border-[#CBD5E1] px-3 text-[12px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
                  >
                    {isId ? 'Coba di Sandbox' : 'Try in Sandbox'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
