import Link from 'next/link';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { DICTIONARIES, Locale } from '@/lib/i18n/dictionaries';

interface CustodyDisclosureBannerProps {
  locale: Locale;
  variant: 'compact' | 'non-deposit-yield' | 'full-footer';
  asOfDate?: string;
}

export function CustodyDisclosureBanner({
  locale,
  variant,
}: CustodyDisclosureBannerProps) {
  const dict = DICTIONARIES[locale];

  if (variant === 'compact') {
    return (
      <div className="border-t border-[#E2E8F0] pt-4 text-[12px] leading-relaxed text-[#3F4756]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <p>
            <span>{dict.home.custodyStrip}</span>{' '}
            <Link
              href={`/${locale}/security`}
              className="font-medium text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF]"
            >
              {dict.home.custodyStripLink}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'non-deposit-yield') {
    return (
      <div
        role="note"
        aria-label={locale === 'id' ? 'Pengungkapan Risiko Investasi' : 'Non-Deposit Yield Risk Disclosure'}
        className="rounded-[8px] border border-[#E2E8F0] bg-[#FEF7E6] px-4 py-3 text-[12px] leading-relaxed text-[#8F5600]"
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8F5600]" aria-hidden="true" />
          <p>{dict.disclosures.nonDepositYield}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-[#E2E8F0] bg-[#F7F8FA]">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="mb-3 font-ledger text-[11px] font-semibold uppercase tracking-wider text-[#5A6475]">
          {dict.footer.regulatoryLedgerTitle}
        </p>
        <div className="grid gap-4 text-[12px] leading-relaxed text-[#3F4756] md:grid-cols-2">
          <p>{dict.disclosures.usFdic}</p>
          <p>{dict.disclosures.sgMas}</p>
          <p>{dict.disclosures.idBiOjk}</p>
          <p>{dict.disclosures.privacySummary}</p>
        </div>
      </div>
    </div>
  );
}
