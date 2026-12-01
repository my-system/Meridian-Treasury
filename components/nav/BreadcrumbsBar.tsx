import Link from 'next/link';
import { BreadcrumbItem } from '@/lib/seo/jsonld';

export function BreadcrumbsBar({ items }: { items: BreadcrumbItem[] }) {
  return (
    <div className="border-b border-[#E2E8F0] bg-[#F7F8FA]">
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex h-[40px] max-w-[1280px] items-center gap-2 overflow-x-auto px-4 font-ledger text-[11px] uppercase tracking-wider text-[#5A6475] sm:px-6 lg:px-8"
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <span key={item.path} className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
              {idx > 0 && <span aria-hidden="true">/</span>}
              {isLast ? (
                <span className="font-semibold text-[#0B0F17]" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="hover:text-[#1D4ED8]">
                  {item.name}
                </Link>
              )}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
