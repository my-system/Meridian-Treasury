import Link from 'next/link';
import { DICTIONARIES, Locale } from '@/lib/i18n/dictionaries';
import { PRODUCTS } from '@/lib/data/products';
import { CustodyDisclosureBanner } from '@/components/trust/CustodyDisclosureBanner';

export function SiteFooter({ locale }: { locale: Locale }) {
  const dict = DICTIONARIES[locale];

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {/* Column 1: Platform */}
          <div>
            <p className="text-[13px] font-semibold text-[#0B0F17]">{dict.footer.platform}</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#3F4756]">
              <li>
                <Link href={`/${locale}/products`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Ringkasan Platform' : 'Platform Overview'}
                </Link>
              </li>
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${locale}/products/${p.slug}`} className="hover:text-[#1D4ED8]">
                    {p.title[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Treasury & Corridors */}
          <div>
            <p className="text-[13px] font-semibold text-[#0B0F17]">{dict.footer.treasuryCorridors}</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#3F4756]">
              <li>
                <Link href={`/${locale}/treasury`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Simulasi Treasuri & Runway' : 'Treasury & Runway Simulator'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/fx-payments`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Kalkulator Spread FX Global' : 'Global FX Spread Comparator'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/pricing`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Jadwal Biaya & TCO' : 'Fee Schedule & TCO Estimator'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/products/accounting-erp-api`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Integrasi ERP & DJP Coretax' : 'ERP, Accurate & Coretax Sync'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/onboarding`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Cek Kelayakan KYB' : 'KYB Eligibility Check'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Trust & Governance */}
          <div>
            <p className="text-[13px] font-semibold text-[#0B0F17]">{dict.footer.trustGovernance}</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#3F4756]">
              <li>
                <Link href={`/${locale}/security`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Pusat Keamanan & Kustodi' : 'Security & Custody Center'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/security#custody`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Pemisahan Aset US / SG / ID' : 'US / SG / ID Safeguarding'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/security#privacy`} className="hover:text-[#1D4ED8]">
                  GDPR · PDPA · UU PDP No. 27/2022
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/security#artifacts`} className="hover:text-[#1D4ED8]">
                  SOC 2 Type II · PCI 4.0.1 · ISO 27001:2022
                </Link>
              </li>
              <li className="font-ledger text-[12px] text-[#5A6475]">dpo@meridiantreasury.example</li>
            </ul>
          </div>

          {/* Column 4: Company & Offices */}
          <div>
            <p className="text-[13px] font-semibold text-[#0B0F17]">{dict.footer.companyOffices}</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#3F4756]">
              <li>
                <Link href={`/${locale}/customers`} className="hover:text-[#1D4ED8]">
                  {locale === 'id' ? 'Studi Kasus ROI CFO' : 'Verified CFO Case Studies'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/showcase`} className="font-medium text-[#1D4ED8] hover:text-[#1E40AF]">
                  {locale === 'id' ? 'Motion Graphic Showcase' : 'Motion Graphic Showcase'}
                </Link>
              </li>
              <li className="text-[12px] text-[#5A6475]">
                Singapore HQ · Marina Bay Financial Centre
              </li>
              <li className="text-[12px] text-[#5A6475]">
                Jakarta Office · SCBD Sudirman, Indonesia
              </li>
              <li className="text-[12px] text-[#5A6475]">
                US Entity · Meridian Treasury Inc. (Delaware)
              </li>
              <li className="pt-1 font-ledger text-[12px] text-[#5A6475]">
                treasury@meridiantreasury.example
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E2E8F0] pt-6 text-[12px] text-[#5A6475] sm:flex-row sm:items-center">
          <p className="font-medium text-[#0B0F17]">
            © 2026 Meridian Treasury Technologies. {locale === 'id' ? 'Seluruh hak dilindungi.' : 'All rights reserved.'}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/en" className={locale === 'en' ? 'font-semibold text-[#0B0F17]' : 'hover:text-[#0B0F17]'}>
              English (Global)
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/id" className={locale === 'id' ? 'font-semibold text-[#0B0F17]' : 'hover:text-[#0B0F17]'}>
              Bahasa Indonesia
            </Link>
          </div>
        </div>
      </div>

      {/* Non-Collapsible Multi-Jurisdictional Statutory Ledger */}
      <CustodyDisclosureBanner locale={locale} variant="full-footer" />
    </footer>
  );
}
