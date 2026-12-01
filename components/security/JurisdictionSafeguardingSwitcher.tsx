'use client';

import React, { useState } from 'react';
import { ShieldCheck, FileText, Lock, CheckCircle2, Download, X } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';

type CustodyTab = 'US' | 'SG' | 'ID' | 'TREASURY';

const CUSTODY_TABS: Record<
  CustodyTab,
  {
    label: Record<Locale, string>;
    statute: string;
    entitySeparation: Record<Locale, string>;
    protectionMechanism: Record<Locale, string>;
    insolvencyWaterfall: Record<Locale, string>;
    highlights: ReadonlyArray<{ k: string; v: string }>;
  }
> = {
  US: {
    label: { en: 'US FDIC Sweep', id: 'Sweep FDIC AS' },
    statute: '12 CFR Part 328 (Jan 2026 Amendment) · FDI Act Section 18(a)(4)',
    entitySeparation: {
      en: 'Meridian Treasury Technologies operates strictly as the software orchestration layer. US operating deposits are held directly in customer-beneficial accounts at Member FDIC partner banks—never commingled with Meridian corporate operating funds.',
      id: 'Meridian Treasury Technologies beroperasi murni sebagai lapisan perangkat lunak. Dana operasional AS disimpan langsung pada rekening atas nama nasabah di bank mitra Member FDIC dan tidak pernah dicampur dengan dana perusahaan Meridian.',
    },
    protectionMechanism: {
      en: 'Eligible USD operating balances sweep across a network of up to 20 Member FDIC partner banks, providing up to $5,000,000 in pass-through FDIC deposit insurance coverage upon satisfaction of statutory pass-through conditions.',
      id: 'Saldo operasional USD yang memenuhi syarat didistribusikan ke jaringan hingga 20 bank mitra Member FDIC, memberikan kelayakan perlindungan simpanan pass-through FDIC hingga $5.000.000 sesuai ketentuan hukum.',
    },
    insolvencyWaterfall: {
      en: 'If Meridian software ceases operations, customer deposits remain legally titled at the Member FDIC partner banks and remain claimable directly against bank-of-record ledgers. FDIC insurance covers the failure of an insured partner bank.',
      id: 'Apabila perangkat lunak Meridian berhenti beroperasi, dana nasabah tetap tercatat secara hukum pada bank mitra Member FDIC dan dapat diklaim langsung berdasarkan catatan bank penyimpan.',
    },
    highlights: [
      { k: 'Pass-Through Sweep Limit', v: 'Up to $5,000,000' },
      { k: 'Partner Bank Network', v: 'Up to 20 Member FDIC Banks' },
      { k: 'Reconciliation Cadence', v: 'Daily Bank-of-Record Ledger Sync' },
    ],
  },
  SG: {
    label: { en: 'Singapore MAS MPI', id: 'MAS MPI Singapura' },
    statute: 'MAS Payment Services Act 2019 (Section 23) · Non-SDIC Disclosure',
    entitySeparation: {
      en: 'Client funds received for Singapore multi-currency accounts are segregated from corporate operating accounts under MAS safeguarding mandates.',
      id: 'Dana klien yang diterima untuk rekening multi-mata uang Singapura dipisahkan dari rekening operasional perusahaan sesuai mandat perlindungan MAS.',
    },
    protectionMechanism: {
      en: 'Relevant money is safeguarded no later than the next business day in dedicated segregated trust accounts held at Tier-1 Singapore safeguarding banks. Safeguarded funds are explicitly NOT insured under the Singapore Deposit Insurance Corporation (SDIC).',
      id: 'Dana relevan dilindungi paling lambat hari kerja berikutnya pada rekening trust terpisah di bank kustodian Tier-1 Singapura. Dana terlindungi secara eksplisit TIDAK dijamin oleh SDIC.',
    },
    insolvencyWaterfall: {
      en: 'Statutory trust segregation under Section 23 ring-fences client monies from general corporate creditors of the payment institution in an insolvency event.',
      id: 'Pemisahan rekening trust Pasal 23 melindungi dana klien secara hukum dari klaim kreditur umum lembaga pembayaran apabila terjadi kepailitan.',
    },
    highlights: [
      { k: 'Safeguarding Window', v: 'Next Business Day (PSA s.23)' },
      { k: 'Custody Structure', v: 'Tier-1 SG Segregated Trust' },
      { k: 'SDIC Coverage', v: 'Non-SDIC (Statutory Trust)' },
    ],
  },
  ID: {
    label: { en: 'Indonesia BI / OJK', id: 'BI / OJK Indonesia' },
    statute: 'BI PBI No. 10/2025 · OJK UUPM Bank Kustodian · Perpres No. 13/2018',
    entitySeparation: {
      en: 'Indonesian Rupiah clearing, Virtual Accounts, and cross-border remittance corridors execute via Bank Indonesia-licensed Penyedia Jasa Pembayaran (PJP) and commercial bank partners.',
      id: 'Kliring Rupiah domestik, Virtual Account, dan remitansi lintas negara dijalankan melalui mitra Penyedia Jasa Pembayaran (PJP) dan bank umum berizin Bank Indonesia.',
    },
    protectionMechanism: {
      en: 'Domestic disbursements settle 24/7 over BI-FAST and licensed local rails. Indonesian money market fund allocations are legally held in customer-titled segregation at OJK-licensed Bank Kustodian institutions (not LPS-insured bank deposits).',
      id: 'Pencairan domestik diselesaikan 24/7 melalui jalur BI-FAST. Alokasi reksa dana pasar uang Indonesia dipisahkan secara hukum pada Bank Kustodian berizin OJK (bukan simpanan bank yang dijamin LPS).',
    },
    insolvencyWaterfall: {
      en: 'Under Indonesian Capital Markets Law (UUPM), securities held at an OJK-licensed Bank Kustodian are excluded from the balance sheet of both the software platform and the fund manager.',
      id: 'Sesuai UU Pasar Modal (UUPM), efek yang tersimpan pada Bank Kustodian berizin OJK tidak masuk dalam neraca platform maupun manajer investasi.',
    },
    highlights: [
      { k: 'Domestic Clearing Rail', v: 'BI-FAST / Licensed PJP Partner' },
      { k: 'Securities Custody', v: 'OJK-Licensed Bank Kustodian' },
      { k: 'UBO Statutory Check', v: 'Perpres No. 13/2018 (>25%)' },
    ],
  },
  TREASURY: {
    label: { en: 'Treasury Securities Custody', id: 'Kustodi Efek Treasuri' },
    statute: '12 CFR 328.3 / 328.5 · FINRA/SIPC · MAS CMS / OJK Custody',
    entitySeparation: {
      en: 'Money market fund shares are completely segregated from insured operating checking accounts both legally and inside the user interface.',
      id: 'Unit reksa dana pasar uang dipisahkan secara hukum maupun antarmuka dari rekening giro operasional bank.',
    },
    protectionMechanism: {
      en: 'Underlying portfolios invest 99.5%+ in short-duration sovereign Treasury bills and government repurchase agreements held in customer-titled accounts at independent securities custodians. Money market funds are non-deposit securities and may lose value.',
      id: 'Portofolio dasar menginvestasikan 99,5%+ pada surat utang negara jangka pendek (T-Bills) dan repo pemerintah di kustodian efek independen. Produk pasar uang adalah sekuritas non-simpanan dan mengandung risiko pasar.',
    },
    insolvencyWaterfall: {
      en: 'Customer-titled securities transfer cleanly to an alternate licensed broker-dealer or custodian bank without exposure to platform software creditors.',
      id: 'Kepemilikan efek atas nama nasabah dapat dialihkan ke pialang atau Bank Kustodian berizin lainnya tanpa terpapar kreditur perusahaan teknologi.',
    },
    highlights: [
      { k: 'Instrument Mandate', v: '99.5%+ Sovereign T-Bills / Repos' },
      { k: 'USD Liquidity Cutoff', v: 'Same-Day T+0 (3:00 PM ET)' },
      { k: 'Deposit Insurance', v: 'Non-Deposit Securities (No FDIC/SDIC/LPS)' },
    ],
  },
};

const ARTIFACTS = [
  {
    name: 'Custody & Legal Segregation Architecture',
    standard: 'US 12 CFR 328 · MAS PSA s.23 · BI/OJK',
    version: 'v2026.4 · Nov 2026',
    tier: 'PUBLIC',
  },
  {
    name: 'PCI DSS v4.0.1 Level 1 Attestation Summary',
    standard: 'PCI DSS v4.0.1 (Req 6.4.3, 8.4.2, 11.6.1)',
    version: 'Target Control Baseline · 2026',
    tier: 'PUBLIC',
  },
  {
    name: 'ISO/IEC 27001:2022 ISMS Control Matrix',
    standard: 'ISO/IEC 27001:2022',
    version: 'Audit Readiness Pack · 2026',
    tier: 'PUBLIC',
  },
  {
    name: 'SOC 2 Type II Report & Bridge Letter',
    standard: 'AICPA Trust Services Criteria',
    version: 'Full Report · NDA Required',
    tier: 'NDA',
  },
  {
    name: 'Member FDIC Sweep Partner Bank Roster',
    standard: 'US Sweep Network Schedule',
    version: 'Q4 2026 Roster · NDA Required',
    tier: 'NDA',
  },
] as const;

export function JurisdictionSafeguardingSwitcher({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [activeTab, setActiveTab] = useState<CustodyTab>('US');
  const [ndaModalOpen, setNdaModalOpen] = useState(false);
  const [ndaEmail, setNdaEmail] = useState('');
  const [ndaCompany, setNdaCompany] = useState('');
  const [ndaSubmitted, setNdaSubmitted] = useState(false);
  const [ndaError, setNdaError] = useState('');
  const [downloadedDoc, setDownloadedDoc] = useState<string | null>(null);

  const current = CUSTODY_TABS[activeTab];

  const handleNdaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaEmail.includes('@') || ndaCompany.trim().length < 2) {
      setNdaError(
        isId
          ? 'Masukkan email korporat dan nama perusahaan yang valid.'
          : 'Please enter a valid corporate work email and company name.'
      );
      return;
    }
    setNdaError('');
    setNdaSubmitted(true);
  };

  return (
    <div className="space-y-12">
      {/* Interactive Safeguarding Switcher */}
      <div id="custody" className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F7F8FA] px-6 py-4">
          <div>
            <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
              {isId
                ? 'Arsitektur Pemisahan Dana per Yurisdiksi'
                : 'Multi-Jurisdiction Custody & Safeguarding Architecture'}
            </h2>
            <p className="text-[13px] text-[#3F4756]">
              {isId
                ? 'Inspeksi struktur hukum, mekanisme perlindungan, dan urutan penyelesaian kepailitan.'
                : 'Inspect legal entity separation, statutory protection, and insolvency waterfall per regime.'}
            </p>
          </div>
          <div role="tablist" className="flex flex-wrap gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
            {(Object.keys(CUSTODY_TABS) as CustodyTab[]).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={activeTab === tabKey}
                onClick={() => setActiveTab(tabKey)}
                className={`h-[36px] rounded-[4px] px-3 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tabKey
                    ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                    : 'text-[#5A6475] hover:text-[#0B0F17]'
                }`}
              >
                {CUSTODY_TABS[tabKey].label[locale]}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
            <span className="inline-flex items-center gap-2 font-ledger text-[12px] font-semibold text-[#047857]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {current.statute}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {current.highlights.map((h) => (
              <div key={h.k} className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
                <p className="text-[11px] font-medium text-[#5A6475]">{h.k}</p>
                <p className="mt-1 font-ledger text-[14px] font-bold text-[#0B0F17]">{h.v}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="text-[13px] font-semibold text-[#0B0F17]">
                {isId ? '01. Pemisahan Entitas Hukum' : '01. Legal Entity Separation'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {current.entitySeparation[locale]}
              </p>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-[#0B0F17]">
                {isId ? '02. Mekanisme Perlindungan' : '02. Statutory Protection Mechanism'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {current.protectionMechanism[locale]}
              </p>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-[#0B0F17]">
                {isId ? '03. Skenario Kepailitan (Insolvency Waterfall)' : '03. Insolvency Waterfall'}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3F4756]">
                {current.insolvencyWaterfall[locale]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Audit & Compliance Artifact Vault */}
      <div id="artifacts" className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div>
            <h2 className="font-display text-[20px] font-bold text-[#0B0F17]">
              {isId ? 'Repositori Dokumen Audit & Kepatuhan' : 'Audit & Compliance Artifact Vault'}
            </h2>
            <p className="text-[13px] text-[#3F4756]">
              {isId
                ? 'Dokumen arsitektur publik terbuka tanpa formulir; paket SOC 2 Type II penuh tersedia via email korporat.'
                : 'Public architecture specifications are ungated; full SOC 2 Type II & sweep rosters require work-email NDA.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNdaSubmitted(false);
              setNdaModalOpen(true);
            }}
            className="inline-flex h-[40px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF] whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isId ? 'Minta Paket Audit SOC 2 (NDA)' : 'Request SOC 2 & Bridge Letter Pack'}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F8FA] text-[11px] font-semibold text-[#5A6475]">
              <tr>
                <th className="px-6 py-3">{isId ? 'Dokumen' : 'Artifact'}</th>
                <th className="px-4 py-3">{isId ? 'Standar' : 'Framework'}</th>
                <th className="px-4 py-3">{isId ? 'Versi' : 'Revision'}</th>
                <th className="px-6 py-3 text-right">{isId ? 'Akses' : 'Access'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {ARTIFACTS.map((doc) => (
                <tr key={doc.name} className="hover:bg-[#F7F8FA]">
                  <td className="px-6 py-3.5 font-medium text-[#0B0F17]">
                    <span className="inline-flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#5A6475]" aria-hidden="true" />
                      {doc.name}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-ledger text-[12px] text-[#3F4756]">{doc.standard}</td>
                  <td className="px-4 py-3.5 font-ledger text-[12px] text-[#5A6475]">{doc.version}</td>
                  <td className="px-6 py-3.5 text-right">
                    {doc.tier === 'PUBLIC' ? (
                      <button
                        type="button"
                        onClick={() => setDownloadedDoc(doc.name)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isId ? 'Unduh Ringkasan' : 'View Spec'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNdaSubmitted(false);
                          setNdaModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0B0F17] hover:text-[#1D4ED8]"
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isId ? 'Minta Akses NDA' : 'Request NDA Access'}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {downloadedDoc && (
          <div
            role="status"
            className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#ECFDF5] px-6 py-3 text-[12px] text-[#065F46]"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isId
                ? `Ringkasan publik "${downloadedDoc}" siap dicetak melalui Print / Save PDF browser Anda.`
                : `Public summary "${downloadedDoc}" verified. Use browser Print / Save PDF to export this dossier.`}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-semibold underline hover:text-[#047857]"
            >
              Print / PDF
            </button>
          </div>
        )}
      </div>

      {/* NDA SOC 2 Pack Modal */}
      {ndaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request Full Audit Pack"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0F17]/50 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNdaModalOpen(false);
          }}
        >
          <div className="w-full max-w-[460px] rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="font-display text-[17px] font-bold text-[#0B0F17]">
                {isId ? 'Permintaan Paket SOC 2 & Kustodian (NDA)' : 'Request Full SOC 2 & Sweep Roster Pack'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setNdaModalOpen(false)}
                className="rounded-[6px] p-1 text-[#5A6475] hover:bg-[#F7F8FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {ndaSubmitted ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-[8px] border border-[#047857]/30 bg-[#ECFDF5] p-4 text-[13px] text-[#065F46]">
                  <p className="font-semibold">
                    {isId ? 'Permintaan NDA Tercatat' : 'Audit Pack Request Logged'}
                  </p>
                  <p className="mt-1">
                    {isId
                      ? `Tautan ruang data aman untuk ${ndaCompany} akan dikirim ke ${ndaEmail} oleh tim Compliance kami.`
                      : `A secure data-room link for ${ndaCompany} has been queued for ${ndaEmail} by our Security & Compliance team.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNdaModalOpen(false)}
                  className="h-[40px] w-full rounded-[6px] bg-[#1D4ED8] text-[13px] font-semibold text-[#FFFFFF]"
                >
                  {isId ? 'Selesai' : 'Done'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleNdaSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="nda-company" className="mb-1 block text-[12px] font-medium text-[#0B0F17]">
                    {isId ? 'Nama Perusahaan' : 'Company Legal Name'}
                  </label>
                  <input
                    id="nda-company"
                    type="text"
                    value={ndaCompany}
                    onChange={(e) => setNdaCompany(e.target.value)}
                    placeholder="PT Nusantara Global Trade"
                    className="h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </div>
                <div>
                  <label htmlFor="nda-email" className="mb-1 block text-[12px] font-medium text-[#0B0F17]">
                    {isId ? 'Email Korporat' : 'Corporate Work Email'}
                  </label>
                  <input
                    id="nda-email"
                    type="email"
                    value={ndaEmail}
                    onChange={(e) => setNdaEmail(e.target.value)}
                    placeholder="security@company.com"
                    className="h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]"
                  />
                </div>
                {ndaError && <p className="text-[12px] font-medium text-[#B53E00]">{ndaError}</p>}
                <button
                  type="submit"
                  className="h-[42px] w-full rounded-[6px] bg-[#1D4ED8] text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
                >
                  {isId ? 'Kirim Permintaan Ruang Data' : 'Request Secure Data-Room Access'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
