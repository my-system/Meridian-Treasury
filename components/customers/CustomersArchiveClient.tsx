'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CASE_STUDIES, CaseCategory } from '@/lib/data/customers';
import { Locale } from '@/lib/i18n/dictionaries';

export function CustomersArchiveClient({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [cat, setCat] = useState<CaseCategory>('all');

  const filters: ReadonlyArray<{ id: CaseCategory; label: string }> = [
    { id: 'all', label: isId ? 'Semua (6)' : 'All Case Studies (6)' },
    { id: 'saas', label: isId ? 'Startup & SaaS' : 'Startups & SaaS' },
    { id: 'trade', label: isId ? 'Ekspor / Impor' : 'Import / Export Trade' },
    { id: 'agency', label: isId ? 'Agensi Global' : 'Remote Agencies' },
    { id: 'multi-entity', label: isId ? 'Grup Multi-Entitas' : 'Multi-Entity Groups' },
  ];

  const items = cat === 'all' ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.category === cat);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-1.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setCat(f.id)}
            className={`h-[36px] rounded-[6px] px-3.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
              cat === f.id
                ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                : 'text-[#5A6475] hover:text-[#0B0F17]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((cs) => (
          <article
            key={cs.slug}
            className="flex flex-col justify-between overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E2E8F0] bg-[#F7F8FA]">
                <img
                  src={cs.contextImageSrc}
                  alt={cs.contextImageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#5A6475]">
                  <span className="font-ledger">{cs.corridors}</span>
                  <span aria-hidden="true">·</span>
                  <span>{cs.erpStack}</span>
                </div>

                <h2 className="mt-2 font-display text-[17px] font-bold leading-snug text-[#0B0F17]">
                  {cs.headline[locale]}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">{cs.summary[locale]}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#E2E8F0] py-3">
                  {cs.kpis.map((k) => (
                    <div key={k.value}>
                      <p className="font-ledger text-[14px] font-bold text-[#047857]">{k.value}</p>
                      <p className="text-[10px] leading-tight text-[#5A6475]">{k.label[locale]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-5 pb-5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={cs.portraitSrc}
                  alt={cs.executiveName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full border border-[#E2E8F0] object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-[#0B0F17]">{cs.executiveName}</p>
                  <p className="truncate text-[11px] text-[#5A6475]">{cs.executiveRole[locale]}</p>
                </div>
              </div>

              <Link
                href={`/${locale}/customers/${cs.slug}`}
                className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
              >
                <span>{isId ? 'Audit ROI' : 'Read Audit'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
