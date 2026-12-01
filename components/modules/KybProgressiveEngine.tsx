'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  FileCheck2,
  Printer,
  Copy,
  Check,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  AccountTier,
  JURISDICTION_DOCS,
  JurisdictionCode,
  KybReadinessDossier,
  evaluateKybEligibility,
} from '@/lib/finance/kyb-router';
import { CURRENCIES, CurrencyCode } from '@/lib/finance/fx-engine';
import { KybOnboardingPayloadSchema } from '@/lib/schemas/fintech-schemas';
import { Locale } from '@/lib/i18n/dictionaries';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

const JURISDICTIONS: ReadonlyArray<{ code: JurisdictionCode; labelEn: string; labelId: string }> = [
  { code: 'ID', labelEn: 'Indonesia (PT / PT PMA)', labelId: 'Indonesia (PT / PT PMA)' },
  { code: 'SG', labelEn: 'Singapore (Pte. Ltd.)', labelId: 'Singapura (Pte. Ltd.)' },
  { code: 'US', labelEn: 'United States (Delaware / LLC)', labelId: 'Amerika Serikat (Delaware / LLC)' },
  { code: 'UK', labelEn: 'United Kingdom (Ltd / LLP)', labelId: 'Inggris Raya (Ltd / LLP)' },
  { code: 'AU', labelEn: 'Australia (Pty Ltd)', labelId: 'Australia (Pty Ltd)' },
  { code: 'EU', labelEn: 'European Union (B.V. / GmbH)', labelId: 'Uni Eropa (B.V. / GmbH)' },
];

const ERP_OPTIONS = [
  { id: 'ACCURATE_ONLINE', label: 'Accurate Online (ID)' },
  { id: 'MEKARI_JURNAL', label: 'Mekari Jurnal (ID)' },
  { id: 'XERO', label: 'Xero' },
  { id: 'QUICKBOOKS', label: 'QuickBooks Online' },
  { id: 'NETSUITE', label: 'Oracle NetSuite' },
  { id: 'SAP_B1', label: 'SAP Business One' },
  { id: 'ODOO', label: 'Odoo' },
  { id: 'OTHER', label: 'Other / Custom API' },
] as const;

type ErpId = (typeof ERP_OPTIONS)[number]['id'];

const FREE_EMAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com']);

const TIER_LABELS: Record<AccountTier, { en: string; id: string }> = {
  GROWTH: { en: 'Growth ($0/mo)', id: 'Growth ($0/bln)' },
  SCALE: { en: 'Scale ($79/mo)', id: 'Scale ($79/bln)' },
  ENTERPRISE_TREASURY: { en: 'Enterprise Treasury (Custom)', id: 'Enterprise Treasury (Kustom)' },
};

export function KybProgressiveEngine({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const searchParams = useSearchParams();
  const { prefill } = useTreasurySession();

  const planParam = searchParams.get('plan');

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('ID');
  const [entityType, setEntityType] = useState<string>(JURISDICTION_DOCS.ID.entityTypes[0]);
  const [legalEntityName, setLegalEntityName] = useState<string>('');
  const [entityCount, setEntityCount] = useState<number>(() =>
    planParam === 'enterprise' ? 3 : 1
  );

  const [monthlyFxVolumeUsd, setMonthlyFxVolumeUsd] = useState<number>(() => {
    if (planParam === 'enterprise') return 300_000;
    if (planParam === 'scale') return 100_000;
    return prefill.monthlyFxVolumeUsd ?? 75_000;
  });
  const [idleCashUsd, setIdleCashUsd] = useState<number>(() => {
    if (planParam === 'enterprise') return 5_000_000;
    if (planParam === 'scale') return 750_000;
    const cashParam = Number(searchParams.get('cash'));
    if (Number.isFinite(cashParam) && cashParam > 0) return cashParam;
    return prefill.idleCashUsd ?? 600_000;
  });
  const [activeCurrencies, setActiveCurrencies] = useState<CurrencyCode[]>(() => {
    if (prefill.activeCurrencies && prefill.activeCurrencies.length > 0) return prefill.activeCurrencies;
    const s = searchParams.get('send') as CurrencyCode | null;
    const r = searchParams.get('recv') as CurrencyCode | null;
    if (s && r && CURRENCIES.includes(s) && CURRENCIES.includes(r)) return [s, r];
    return ['USD', 'IDR', 'SGD'];
  });

  const [erpStack, setErpStack] = useState<ErpId[]>(['ACCURATE_ONLINE']);
  const [teamSize, setTeamSize] = useState<number>(18);

  const [contactName, setContactName] = useState<string>('');
  const [workEmail, setWorkEmail] = useState<string>('');
  const [jobTitle, setJobTitle] = useState<string>('');
  const [privacyConsent, setPrivacyConsent] = useState<boolean>(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedDossier, setSubmittedDossier] = useState<KybReadinessDossier | null>(null);
  const [copied, setCopied] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const handleJurisdictionChange = (next: JurisdictionCode) => {
    setJurisdiction(next);
    setEntityType(JURISDICTION_DOCS[next].entityTypes[0]);
  };

  const toggleCurrency = (c: CurrencyCode) => {
    setActiveCurrencies((prev) =>
      prev.includes(c) ? (prev.length === 1 ? prev : prev.filter((x) => x !== c)) : [...prev, c]
    );
  };

  const toggleErp = (id: ErpId) => {
    setErpStack((prev) =>
      prev.includes(id) ? (prev.length === 1 ? prev : prev.filter((x) => x !== id)) : [...prev, id]
    );
  };

  // Live preview of eligibility & required checklist as user progresses
  const livePreview = useMemo(
    () =>
      evaluateKybEligibility({
        jurisdiction,
        entityName: legalEntityName || 'PENDING ENTITY',
        entityType,
        monthlyFxVolumeUsd,
        idleCashUsd,
        entityCount,
        erpStack,
        teamSize,
      }),
    [jurisdiction, legalEntityName, entityType, monthlyFxVolumeUsd, idleCashUsd, entityCount, erpStack, teamSize]
  );

  const isPersonalEmailHint = useMemo(() => {
    const domain = workEmail.trim().toLowerCase().split('@')[1];
    return Boolean(domain && FREE_EMAIL_DOMAINS.has(domain));
  }, [workEmail]);

  const advanceStep = () => {
    setErrors({});
    if (step === 1) {
      if (legalEntityName.trim().length < 2) {
        setErrors({
          legalEntityName: isId
            ? 'Masukkan nama resmi badan hukum minimal 2 karakter.'
            : 'Please enter your registered legal entity name (minimum 2 characters).',
        });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = KybOnboardingPayloadSchema.safeParse({
      jurisdiction,
      entityType,
      legalEntityName,
      entityCount,
      monthlyFxVolumeUsd,
      idleCashUsd,
      activeCurrencies,
      erpStack,
      teamSize,
      contactName,
      workEmail,
      jobTitle,
      privacyConsentAccepted: privacyConsent,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    const dossier = evaluateKybEligibility({
      jurisdiction: parsed.data.jurisdiction,
      entityName: parsed.data.legalEntityName,
      entityType: parsed.data.entityType,
      monthlyFxVolumeUsd: parsed.data.monthlyFxVolumeUsd,
      idleCashUsd: parsed.data.idleCashUsd,
      entityCount: parsed.data.entityCount,
      erpStack: parsed.data.erpStack,
      teamSize: parsed.data.teamSize,
    });
    setSubmittedDossier(dossier);
  };

  const handleCopyChecklist = async () => {
    if (!submittedDossier) return;
    const text = [
      `Meridian Treasury KYB Readiness Dossier`,
      `Reference ID: ${submittedDossier.referenceId}`,
      `Entity: ${legalEntityName} (${jurisdiction} · ${entityType})`,
      `Recommended Tier: ${submittedDossier.recommendedTier}`,
      `Indicative FX Spread: ${submittedDossier.indicativeMajorFxBps} bps Major / ${submittedDossier.indicativeIdrFxBps} bps IDR`,
      `SLA: ${submittedDossier.estimatedApprovalSla}`,
      `Statutory Framework: ${submittedDossier.statutoryFramework}`,
      `Required Documents:`,
      ...submittedDossier.requiredDocuments.map((d, i) => `  ${i + 1}. ${d.label} — ${d.statutoryNote}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (submittedDossier) {
    return (
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6">
          <div>
            <p className="font-ledger text-[12px] font-semibold uppercase tracking-wider text-[#047857]">
              {isId ? 'Dokumen Kesiapan KYB Diterbitkan' : 'KYB Eligibility & Readiness Dossier Issued'}
            </p>
            <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-[#0B0F17]">
              {legalEntityName}
            </h1>
            <p className="mt-1 text-[14px] text-[#3F4756]">
              {entityType} · {jurisdiction} · {contactName} ({jobTitle})
            </p>
          </div>

          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] px-4 py-3 text-right">
            <p className="text-[11px] font-medium text-[#5A6475]">
              {isId ? 'ID Referensi Deterministik' : 'Application Reference ID'}
            </p>
            <p
              data-testid="kyb-reference-id"
              className="mt-0.5 font-ledger text-[20px] font-bold tracking-wider text-[#1D4ED8]"
            >
              {submittedDossier.referenceId}
            </p>
          </div>
        </div>

        {/* Tier & Pricing Assignment */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#ECFDF5] p-4">
            <p className="text-[11px] font-semibold text-[#065F46]">
              {isId ? 'Paket Direkomendasikan' : 'Assigned Account Tier'}
            </p>
            <p data-testid="kyb-assigned-tier" className="mt-1 font-display text-[18px] font-bold text-[#065F46]">
              {TIER_LABELS[submittedDossier.recommendedTier][locale]}
            </p>
          </div>

          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
            <p className="text-[11px] font-semibold text-[#5A6475]">
              {isId ? 'Indikasi Spread FX' : 'Indicative FX Spread'}
            </p>
            <p className="mt-1 font-ledger text-[18px] font-bold text-[#0B0F17]">
              {submittedDossier.indicativeMajorFxBps} bps{' '}
              <span className="text-[12px] font-normal text-[#5A6475]">
                ({submittedDossier.indicativeIdrFxBps} bps IDR)
              </span>
            </p>
          </div>

          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
            <p className="text-[11px] font-semibold text-[#5A6475]">
              {isId ? 'Estimasi SLA Verifikasi' : 'Underwriting SLA'}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-[#0B0F17]">
              {submittedDossier.estimatedApprovalSla}
            </p>
          </div>
        </div>

        {/* Jurisdiction Checklist */}
        <div className="mt-6 rounded-[8px] border border-[#E2E8F0] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#0B0F17]">
                {isId ? 'Daftar Dokumen Wajib Yurisdiksi' : 'Mandatory Jurisdiction KYB Checklist'}
              </h2>
              <p className="font-ledger text-[11px] text-[#5A6475]">{submittedDossier.statutoryFramework}</p>
            </div>
            <span className="font-ledger text-[12px] font-semibold text-[#047857]">
              {submittedDossier.requiredDocuments.length} {isId ? 'Dokumen' : 'Documents'}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-[#E2E8F0]">
            {submittedDossier.requiredDocuments.map((doc) => (
              <li key={doc.code} className="flex items-start gap-3 py-3">
                <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                <div>
                  <p className="text-[13px] font-semibold text-[#0B0F17]">{doc.label}</p>
                  <p className="text-[12px] text-[#5A6475]">{doc.statutoryNote}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Dual Terminal Routing */}
        <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyChecklist}
              className="inline-flex h-[40px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[13px] font-medium text-[#0B0F17] hover:bg-[#F7F8FA]"
            >
              {copied ? <Check className="h-4 w-4 text-[#047857]" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? (isId ? 'Tersalin' : 'Copied') : isId ? 'Salin Checklist' : 'Copy Checklist'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-[40px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[13px] font-medium text-[#0B0F17] hover:bg-[#F7F8FA]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isId ? 'Cetak / Simpan PDF' : 'Print / Save Readiness PDF'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBookingConfirmed(true)}
            className="inline-flex h-[44px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>
              {submittedDossier.routeToTreasurySpecialist
                ? isId
                  ? 'Jadwalkan Spesialis Treasuri Enterprise'
                  : 'Book Enterprise Treasury Specialist'
                : isId
                  ? 'Lanjut ke Portal Unggah Dokumen KYB'
                  : 'Proceed to Secure KYB Document Vault'}
            </span>
          </button>
        </div>

        {bookingConfirmed && (
          <div
            role="status"
            className="mt-4 rounded-[8px] border border-[#047857]/30 bg-[#ECFDF5] p-4 text-[13px] text-[#065F46]"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                {submittedDossier.routeToTreasurySpecialist
                  ? isId
                    ? `Permintaan konsultasi Enterprise Treasury untuk ${submittedDossier.referenceId} tercatat. Tim Treasuri Singapura/Jakarta akan menghubungi ${workEmail} dalam 2 jam kerja.`
                    : `Enterprise Treasury review queued for ${submittedDossier.referenceId}. Our Singapore/US desk will confirm a slot with ${workEmail} within 2 business hours.`
                  : isId
                    ? `Tautan unggah dokumen terenkripsi untuk ${submittedDossier.referenceId} telah disiapkan bagi ${workEmail} sesuai standar UU PDP & PDPA.`
                    : `Encrypted document upload session prepared for ${submittedDossier.referenceId} (${workEmail}) with full audit logging.`}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left 7 cols: 4-Step Progressive Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7"
      >
        {/* Step Progress Bar */}
        <div className="mb-6 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          {([1, 2, 3, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                if (s < step) setStep(s);
              }}
              disabled={s > step}
              className={`flex items-center gap-2 text-[12px] font-semibold ${
                s === step
                  ? 'text-[#1D4ED8]'
                  : s < step
                    ? 'text-[#047857]'
                    : 'text-[#5A6475] opacity-60'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-[4px] font-ledger text-[11px] ${
                  s === step
                    ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                    : s < step
                      ? 'bg-[#ECFDF5] text-[#047857]'
                      : 'bg-[#EEF1F6] text-[#5A6475]'
                }`}
              >
                0{s}
              </span>
              <span className="hidden sm:inline">
                {s === 1
                  ? isId
                    ? 'Entitas'
                    : 'Entity'
                  : s === 2
                    ? isId
                      ? 'Volume & Kas'
                      : 'Volume & Cash'
                    : s === 3
                      ? isId
                        ? 'ERP & Tim'
                        : 'ERP & Team'
                      : isId
                        ? 'Kontak'
                        : 'Contact'}
              </span>
            </button>
          ))}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId ? '01. Yurisdiksi & Badan Hukum' : '01. Entity Jurisdiction & Legal Structure'}
              </h1>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Pilih negara pendirian entitas utama untuk menampilkan daftar dokumen KYB wajib.'
                  : 'Select your primary incorporation jurisdiction to preview mandatory KYB documentation upfront.'}
              </p>
            </div>

            <div>
              <label htmlFor="kyb-jurisdiction" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Yurisdiksi Pendirian' : 'Incorporation Jurisdiction'}
              </label>
              <select
                id="kyb-jurisdiction"
                value={jurisdiction}
                onChange={(e) => handleJurisdictionChange(e.target.value as JurisdictionCode)}
                className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-[14px] text-[#0B0F17]"
              >
                {JURISDICTIONS.map((j) => (
                  <option key={j.code} value={j.code}>
                    {isId ? j.labelId : j.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="kyb-entity-type" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Bentuk Badan Usaha' : 'Legal Entity Type'}
                </label>
                <select
                  id="kyb-entity-type"
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value)}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-[14px] text-[#0B0F17]"
                >
                  {JURISDICTION_DOCS[jurisdiction].entityTypes.map((et) => (
                    <option key={et} value={et}>
                      {et}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="kyb-entity-count" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Jumlah Entitas / Anak Perusahaan' : 'Legal Entities to Onboard'}
                </label>
                <input
                  id="kyb-entity-count"
                  type="number"
                  min={1}
                  max={50}
                  value={entityCount}
                  onChange={(e) => setEntityCount(Math.max(1, Number(e.target.value) || 1))}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 font-ledger text-[14px] text-[#0B0F17]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="kyb-legal-name" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Nama Resmi Perusahaan (Sesuai Akta / ACRA / COI)' : 'Registered Legal Entity Name'}
              </label>
              <input
                id="kyb-legal-name"
                type="text"
                placeholder={jurisdiction === 'ID' ? 'PT Nusantara Global Trade' : 'Acme Holdings Pte. Ltd.'}
                value={legalEntityName}
                onChange={(e) => setLegalEntityName(e.target.value)}
                className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[14px] text-[#0B0F17]"
              />
              {errors.legalEntityName && (
                <p className="mt-1.5 text-[12px] font-medium text-[#B53E00]">{errors.legalEntityName}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId ? '02. Volume FX & Profil Likuiditas' : '02. Monthly FX Volume & Reserve Profile'}
              </h1>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Digunakan untuk menentukan indikasi spread bps dan kelayakan paket Scale atau Enterprise Treasury.'
                  : 'Determines your transparent basis-point spread tier and whether dedicated Treasury Desk routing applies.'}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="kyb-fx-vol" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Estimasi FX Lintas Negara / Bulan (USD)' : 'Monthly Cross-Border FX Volume (USD)'}
                </label>
                <input
                  id="kyb-fx-vol"
                  type="number"
                  min={0}
                  step={5000}
                  value={monthlyFxVolumeUsd}
                  onChange={(e) => setMonthlyFxVolumeUsd(Math.max(0, Number(e.target.value) || 0))}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 font-ledger text-[14px] text-[#0B0F17]"
                />
              </div>

              <div>
                <label htmlFor="kyb-idle-cash" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Estimasi Cadangan Kas / Treasuri (USD)' : 'Estimated Idle Cash / Reserves (USD)'}
                </label>
                <input
                  id="kyb-idle-cash"
                  type="number"
                  min={0}
                  step={25000}
                  value={idleCashUsd}
                  onChange={(e) => setIdleCashUsd(Math.max(0, Number(e.target.value) || 0))}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 font-ledger text-[14px] text-[#0B0F17]"
                />
              </div>
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Mata Uang Operasional Aktif' : 'Active Operating Currencies'}
              </span>
              <div className="flex flex-wrap gap-2">
                {CURRENCIES.map((c) => {
                  const selected = activeCurrencies.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCurrency(c)}
                      className={`h-[38px] rounded-[6px] border px-3.5 font-ledger text-[13px] font-semibold transition-colors ${
                        selected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#3F4756] hover:border-[#0B0F17]'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId ? '03. Sistem Akuntansi / ERP & Ukuran Tim' : '03. Accounting / ERP Stack & Team Size'}
              </h1>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Kami menyiapkan konektor COA, selisih kurs terealisasi, dan format ekspor Coretax sejak hari pertama.'
                  : 'We pre-configure GL mapping, realized FX journals, and tax export packs before your account goes live.'}
              </p>
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Software Akuntansi / ERP' : 'Primary Accounting / ERP Platform(s)'}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ERP_OPTIONS.map((erp) => {
                  const active = erpStack.includes(erp.id);
                  return (
                    <button
                      key={erp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleErp(erp.id)}
                      className={`h-[42px] rounded-[6px] border px-3 text-left text-[13px] font-medium transition-colors ${
                        active
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#3F4756] hover:border-[#0B0F17]'
                      }`}
                    >
                      {erp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="kyb-team-size" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Jumlah Pengguna Keuangan & Pemegang Kartu' : 'Finance Users & Active Cardholders'}
              </label>
              <input
                id="kyb-team-size"
                type="number"
                min={1}
                max={10000}
                value={teamSize}
                onChange={(e) => setTeamSize(Math.max(1, Number(e.target.value) || 1))}
                className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 font-ledger text-[14px] text-[#0B0F17]"
              />
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-[22px] font-bold text-[#0B0F17]">
                {isId ? '04. Penandatangan Resmi & Persetujuan Privasi' : '04. Authorized Contact & Privacy Consent'}
              </h1>
              <p className="mt-1 text-[13px] text-[#3F4756]">
                {isId
                  ? 'Terbitkan ID Referensi KYB deterministik serta daftar dokumen resmi untuk entitas Anda.'
                  : 'Generate your deterministic KYB Reference ID and statutory readiness dossier.'}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="kyb-contact-name" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Nama Lengkap' : 'Full Name'}
                </label>
                <input
                  id="kyb-contact-name"
                  type="text"
                  placeholder="Hendra Wijaya"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[14px] text-[#0B0F17]"
                />
                {errors.contactName && (
                  <p className="mt-1 text-[12px] font-medium text-[#B53E00]">{errors.contactName}</p>
                )}
              </div>

              <div>
                <label htmlFor="kyb-job-title" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                  {isId ? 'Jabatan' : 'Role / Title'}
                </label>
                <input
                  id="kyb-job-title"
                  type="text"
                  placeholder="CFO / Finance Director"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[14px] text-[#0B0F17]"
                />
                {errors.jobTitle && (
                  <p className="mt-1 text-[12px] font-medium text-[#B53E00]">{errors.jobTitle}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="kyb-work-email" className="mb-1.5 block text-[13px] font-medium text-[#0B0F17]">
                {isId ? 'Email Korporat' : 'Corporate Work Email'}
              </label>
              <input
                id="kyb-work-email"
                type="email"
                placeholder="cfo@company.co.id"
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                className="h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-[14px] text-[#0B0F17]"
              />
              {isPersonalEmailHint && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#8F5600]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isId
                      ? 'Saran: gunakan email domain korporat untuk mempercepat verifikasi KYB (opsional).'
                      : 'Tip: corporate domain emails accelerate KYB entity verification (non-blocking).'}
                  </span>
                </p>
              )}
              {errors.workEmail && (
                <p className="mt-1 text-[12px] font-medium text-[#B53E00]">{errors.workEmail}</p>
              )}
            </div>

            <label className="flex items-start gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4 text-[12px] leading-relaxed text-[#3F4756]">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#1D4ED8]"
              />
              <span>
                {isId
                  ? 'Saya menyetujui pemrosesan data entitas dan kontak untuk uji kelayakan KYB sesuai UU PDP No. 27/2022 (Pasal 4(2)(f) & Pasal 56), PDPA Singapura, dan GDPR.'
                  : 'I provide explicit consent to process corporate and contact data for KYB eligibility assessment under Indonesia UU PDP No. 27/2022, Singapore PDPA, and EU GDPR.'}
              </span>
            </label>
            {errors.privacyConsentAccepted && (
              <p className="text-[12px] font-medium text-[#B53E00]">{errors.privacyConsentAccepted}</p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E2E8F0] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex h-[42px] items-center gap-1.5 rounded-[6px] border border-[#CBD5E1] px-4 text-[13px] font-semibold text-[#0B0F17] hover:bg-[#F7F8FA]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{isId ? 'Sebelumnya' : 'Back'}</span>
            </button>
          ) : (
            <span className="font-ledger text-[11px] text-[#5A6475]">
              TLS 1.3 · UU PDP / PDPA
            </span>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={advanceStep}
              className="inline-flex h-[42px] items-center gap-1.5 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
            >
              <span>{isId ? 'Lanjut' : 'Continue'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex h-[42px] items-center gap-1.5 rounded-[6px] bg-[#1D4ED8] px-5 text-[13px] font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
            >
              <span>{isId ? 'Terbitkan Dokumen Kesiapan KYB' : 'Generate KYB Readiness Dossier'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {/* Right 5 cols: Sticky Live Eligibility & Document Readiness Preview */}
      <aside className="space-y-4 lg:col-span-5">
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#F7F8FA] p-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <span className="text-[12px] font-semibold text-[#0B0F17]">
              {isId ? 'Pratinjau Kelayakan Real-Time' : 'Live Eligibility Preview'}
            </span>
            <span className="font-ledger text-[11px] font-semibold text-[#047857]">
              {TIER_LABELS[livePreview.recommendedTier][locale]}
            </span>
          </div>

          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-[#5A6475]">{isId ? 'Indikasi FX Utama' : 'Indicative Major FX'}</dt>
              <dd className="font-ledger font-semibold text-[#0B0F17]">{livePreview.indicativeMajorFxBps} bps</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5A6475]">{isId ? 'Indikasi FX IDR' : 'Indicative IDR FX'}</dt>
              <dd className="font-ledger font-semibold text-[#0B0F17]">{livePreview.indicativeIdrFxBps} bps</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5A6475]">{isId ? 'Estimasi SLA' : 'Approval SLA'}</dt>
              <dd className="text-right font-medium text-[#0B0F17]">{livePreview.estimatedApprovalSla}</dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4">
            <p className="text-[12px] font-semibold text-[#0B0F17]">
              {isId ? `Checklist Dokumen (${jurisdiction})` : `Required Documents (${jurisdiction})`}
            </p>
            <p className="mt-0.5 font-ledger text-[11px] text-[#5A6475]">{livePreview.statutoryFramework}</p>
            <ul className="mt-3 space-y-2">
              {livePreview.requiredDocuments.map((d) => (
                <li key={d.code} className="flex items-start gap-2 text-[12px] text-[#3F4756]">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" aria-hidden="true" />
                  <span>{d.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
