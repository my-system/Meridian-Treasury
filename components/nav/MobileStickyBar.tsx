'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DICTIONARIES, Locale } from '@/lib/i18n/dictionaries';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

export function MobileStickyBar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const { openSandbox } = useTreasurySession();
  const dict = DICTIONARIES[locale];

  if (pathname.endsWith('/onboarding')) return null;

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8F0] bg-[#FFFFFF]/95 px-4 py-2 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => openSandbox('fx')}
          className="h-[44px] rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-[13px] font-semibold text-[#0B0F17] whitespace-nowrap"
        >
          {dict.nav.liveSandbox}
        </button>
        <Link
          href={`/${locale}/onboarding`}
          className="inline-flex h-[44px] items-center justify-center rounded-[6px] bg-[#1D4ED8] px-3 text-[13px] font-semibold text-[#FFFFFF] whitespace-nowrap"
        >
          {dict.nav.openAccount}
        </Link>
      </div>
    </div>
  );
}
