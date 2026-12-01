'use client';

import { Printer } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';

export function PrintMemoButton({ locale }: { locale: Locale }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex h-[40px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA] whitespace-nowrap"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>{locale === 'id' ? 'Cetak / Simpan Memo PDF' : 'Print / Save Board PDF'}</span>
    </button>
  );
}
