import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KeyRound, Lock, ShieldCheck, FileLock2, ArrowRight } from 'lucide-react';
import { isValidLocale } from '@/lib/i18n/dictionaries';
import { buildEntityGraphJsonLd } from '@/lib/seo/jsonld';
import { JsonLdScript } from '@/components/ui/JsonLdScript';
import { BreadcrumbsBar } from '@/components/nav/BreadcrumbsBar';
import { JurisdictionSafeguardingSwitcher } from '@/components/security/JurisdictionSafeguardingSwitcher';

export default async function SecurityCenterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isId = locale === 'id';

  const breadcrumbs = [
    { name: isId ? 'Beranda' : 'Home', path: `/${locale}` },
    { name: isId ? 'Keamanan & Kepatuhan' : 'Security & Custody', path: `/${locale}/security` },
  ];

  const jsonLd = buildEntityGraphJsonLd({
    locale,
    includeFinancialService: true,
    breadcrumbs,
  });

  const securityPillars = [
    {
      icon: <KeyRound className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />,
      title: isId ? 'Identitas & MFA FIDO2' : 'Identity & FIDO2 MFA',
      detail: isId
        ? 'Autentikasi kunci perangkat keras FIDO2/WebAuthn tahan phishing (PCI DSS 4.0.1 Req 8.4.2), SAML 2.0 SSO, dan SCIM.'
        : 'Phishing-resistant FIDO2/WebAuthn hardware keys (PCI DSS 4.0.1 Req 8.4.2), SAML 2.0 SSO, and automated SCIM provisioning.',
    },
    {
      icon: <Lock className="h-5 w-5 text-[#047857]" aria-hidden="true" />,
      title: isId ? 'Enkripsi & Rotasi HSM' : 'Cryptography & HSM',
      detail: isId
        ? 'TLS 1.3 saat transit, enkripsi AES-256-GCM saat tersimpan, serta manajemen kunci perangkat keras HSM terpisah.'
        : 'TLS 1.3 in transit, AES-256-GCM at rest, dedicated FIPS-validated HSM key rotation, and zero plaintext credentials.',
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />,
      title: isId ? 'Tata Kelola Akses RBAC' : 'RBAC & Dual-Control',
      detail: isId
        ? 'Pemisahan pembuat dan penyetuju transaksi, daftar putih IP, serta tinjauan akses 6 bulanan (PCI DSS Req 7.2.4).'
        : 'Strict maker-checker payment segregation, corporate IP allowlisting, and semi-annual access recertification (Req 7.2.4).',
    },
    {
      icon: <FileLock2 className="h-5 w-5 text-[#047857]" aria-hidden="true" />,
      title: isId ? 'Integritas Skrip Klien' : 'Client Script Integrity',
      detail: isId
        ? 'Content Security Policy (CSP) ketat dan pemantauan integritas skrip halaman pembayaran sesuai PCI DSS Req 6.4.3 & 11.6.1.'
        : 'Strict CSP headers, Subresource Integrity (SRI), and real-time payment-page script tamper alerts (Req 6.4.3 & 11.6.1).',
    },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <BreadcrumbsBar items={breadcrumbs} />

      {/* 1. Security Hero & Attestation Status */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-6">
            <p className="font-ledger text-[12px] font-semibold text-[#047857]">
              SOC 2 Type II · ISO/IEC 27001:2022 · PCI DSS v4.0.1
            </p>
            <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0F17]">
              {isId
                ? 'Dirancang untuk Kustodi Institusional, Pemisahan Hukum & Audit Eksternal.'
                : 'Engineered for Institutional Custody, Legal Segregation, and External Audit.'}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#3F4756]">
              {isId
                ? 'Tinjau struktur pemisahan aset lintas AS, Singapura, dan Indonesia, kontrol PCI DSS v4.0.1, serta kepatuhan privasi UU PDP, PDPA, dan GDPR dalam satu pusat dokumentasi.'
                : 'Verify legal fund segregation across US, Singapore, and Indonesia regimes, PCI DSS v4.0.1 controls, and cross-border privacy governance in one transparent center.'}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA]">
              <img
                src="/assets/aistudio/Modern_architectural_atrium_dayl__d95f65bd_34da43fc.jpg"
                alt="Daylit institutional architectural atrium representing structural financial custody"
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Jurisdiction Safeguarding Switcher & Artifact Vault */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <JurisdictionSafeguardingSwitcher locale={locale} />
        </div>
      </section>

      {/* 3. Application Security, Cryptography & Hardware FIDO2 Showcase */}
      <section className="border-b border-[#E2E8F0] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA]">
                <img
                  src="/assets/aistudio/USB-C_hardware_security_key_on_c9681d0d_841d9e5d.jpg"
                  alt="USB-C FIDO2 hardware security key used for cryptographic wire approvals"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="mt-2 font-ledger text-[11px] text-[#5A6475]">
                PCI DSS v4.0.1 Req 8.4.2 · Hardware-backed FIDO2 / WebAuthn wire authorization
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {securityPillars.map((p) => (
                <div key={p.title} className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-5">
                  {p.icon}
                  <h2 className="mt-3 font-display text-[16px] font-bold text-[#0B0F17]">{p.title}</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#3F4756]">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Cross-Border Data Privacy Governance */}
      <section id="privacy" className="bg-[#F7F8FA] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-[24px] font-bold text-[#0B0F17]">
                {isId
                  ? 'Tata Kelola Privasi Data Lintas Negara (UU PDP · PDPA · GDPR)'
                  : 'Cross-Border Data Privacy Governance (UU PDP · PDPA · GDPR)'}
              </h2>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                Data Protection Officer (DPO):{' '}
                <span className="font-ledger font-semibold text-[#0B0F17]">dpo@meridiantreasury.example</span>
              </p>
            </div>
            <Link
              href={`/${locale}/onboarding`}
              className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
            >
              <span>{isId ? 'Mulai Uji Kelayakan KYB' : 'Start KYB Readiness Check'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <p className="font-ledger text-[11px] font-semibold text-[#047857]">Indonesia · UU PDP No. 27/2022</p>
              <h3 className="mt-2 font-display text-[16px] font-bold text-[#0B0F17]">
                Specific Financial Data (Ps. 4(2)(f))
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Penunjukan DPO resmi (Ps. 53), pengamanan transfer data lintas negara (Ps. 56), dan protokol notifikasi insiden 3x24 jam.'
                  : 'Appointed DPO (Ps. 53), contractual cross-border transfer safeguards (Ps. 56), and 3x24-hour breach notification protocol.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <p className="font-ledger text-[11px] font-semibold text-[#1D4ED8]">Singapore · PDPA</p>
              <h3 className="mt-2 font-display text-[16px] font-bold text-[#0B0F17]">
                Published DPO & 3-Day Breach SLA
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Pencatatan persetujuan eksplisit, tata kelola akses terbatas, dan pelaporan pelanggaran data maksimal 3 hari kalender.'
                  : 'Explicit consent audit logs, purpose-limited financial data retention, and mandatory 3-calendar-day PDPC breach reporting.'}
              </p>
            </div>

            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5">
              <p className="font-ledger text-[11px] font-semibold text-[#0B0F17]">European Union · GDPR</p>
              <h3 className="mt-2 font-display text-[16px] font-bold text-[#0B0F17]">
                Standard Contractual Clauses & DPA
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#3F4756]">
                {isId
                  ? 'Perjanjian Pemrosesan Data (DPA) lengkap dengan SCC, enkripsi regional, dan hak portabilitas data korporat.'
                  : 'Executed Data Processing Addenda (DPA) incorporating EU SCCs, encryption-at-rest, and verified sub-processor transparency.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
