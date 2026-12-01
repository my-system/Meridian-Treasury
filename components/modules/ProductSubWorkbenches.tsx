'use client';

import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, ShieldCheck } from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';

// 1. Local Clearing Rail Inspector (for /products/multi-currency-accounts)
const LOCAL_RAILS = [
  {
    code: 'USD',
    rail: 'US ACH & Fedwire',
    holder: 'Meridian Demo Pte. Ltd.',
    routingLabel: 'ABA Routing Number',
    routingValue: '026073150',
    accountLabel: 'Account Number',
    accountValue: '8492-0194-3318',
    swift: 'MRDNUS33XXX',
    custody: 'Member FDIC Sweep Network (up to $5M pass-through)',
    settlement: 'Same-Day ACH / Fedwire T+0',
  },
  {
    code: 'SGD',
    rail: 'Singapore FAST / GIRO / PayNow',
    holder: 'Meridian Demo Pte. Ltd.',
    routingLabel: 'Bank & Branch Code',
    routingValue: '7171 · 081',
    accountLabel: 'SGD Account Number',
    accountValue: '081-940281-6',
    swift: 'MRDNSGSGXXX',
    custody: 'MAS PSA s.23 Tier-1 Safeguarded Trust (non-SDIC)',
    settlement: '24/7 Instant FAST',
  },
  {
    code: 'IDR',
    rail: 'Indonesia BI-FAST & Virtual Account',
    holder: 'PT Meridian Demo Nusantara',
    routingLabel: 'BI-FAST Bank Code',
    routingValue: '014 / Partner PJP',
    accountLabel: 'Corporate VA / Account',
    accountValue: '8801-0492-1940-882',
    swift: 'MRDNIDJAXXX',
    custody: 'Bank Indonesia-licensed PJP & commercial bank clearing',
    settlement: '24/7 BI-FAST Instant',
  },
  {
    code: 'EUR',
    rail: 'EU SEPA Instant',
    holder: 'Meridian Demo B.V.',
    routingLabel: 'SEPA BIC',
    routingValue: 'MRDNNL2AXXX',
    accountLabel: 'IBAN',
    accountValue: 'NL82 MRDN 0491 8204 11',
    swift: 'MRDNNL2AXXX',
    custody: 'Safeguarded EEA Payment Institution Account',
    settlement: 'SEPA Instant (<10 sec)',
  },
  {
    code: 'GBP',
    rail: 'UK Faster Payments (FPS)',
    holder: 'Meridian Demo UK Ltd.',
    routingLabel: 'Sort Code',
    routingValue: '04-00-75',
    accountLabel: 'Account Number',
    accountValue: '74920184',
    swift: 'MRDNGB2LXXX',
    custody: 'UK Safeguarded Client Account',
    settlement: '24/7 Faster Payments',
  },
] as const;

export function LocalClearingRailInspector({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [selected, setSelected] = useState<(typeof LOCAL_RAILS)[number]>(LOCAL_RAILS[0]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyVal = async (val: string, field: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <h2 className="font-display text-[18px] font-bold text-[#0B0F17]">
            {isId ? 'Inspektor Detail Rekening Kliring Lokal' : 'Interactive Local Clearing Account Inspector'}
          </h2>
          <p className="text-[13px] text-[#3F4756]">
            {isId
              ? 'Pilih mata uang untuk melihat kredensial penerimaan lokal, jalur kliring, dan rezim kustodi.'
              : 'Select a currency to inspect local receiving credentials, settlement rail, and statutory custody regime.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
          {LOCAL_RAILS.map((r) => (
            <button
              key={r.code}
              type="button"
              onClick={() => setSelected(r)}
              className={`h-[34px] rounded-[4px] px-3 font-ledger text-[12px] font-semibold transition-colors ${
                selected.code === r.code
                  ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                  : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              {r.code}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
          <p className="text-[11px] font-medium text-[#5A6475]">{selected.routingLabel}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-ledger text-[15px] font-semibold text-[#0B0F17]">{selected.routingValue}</span>
            <button
              type="button"
              onClick={() => copyVal(selected.routingValue, 'routing')}
              aria-label="Copy routing number"
              className="text-[#5A6475] hover:text-[#1D4ED8]"
            >
              {copiedField === 'routing' ? <Check className="h-4 w-4 text-[#047857]" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
          <p className="text-[11px] font-medium text-[#5A6475]">{selected.accountLabel}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-ledger text-[15px] font-semibold text-[#0B0F17]">{selected.accountValue}</span>
            <button
              type="button"
              onClick={() => copyVal(selected.accountValue, 'account')}
              aria-label="Copy account number"
              className="text-[#5A6475] hover:text-[#1D4ED8]"
            >
              {copiedField === 'account' ? <Check className="h-4 w-4 text-[#047857]" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-4">
          <p className="text-[11px] font-medium text-[#5A6475]">SWIFT / BIC ({selected.rail})</p>
          <p className="mt-1 font-ledger text-[15px] font-semibold text-[#0B0F17]">{selected.swift}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#ECFDF5] px-4 py-3 text-[12px] text-[#065F46]">
        <span className="inline-flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          {selected.custody}
        </span>
        <span className="font-ledger font-semibold">{selected.settlement} · $0 Inbound</span>
      </div>
    </div>
  );
}

// 2. Maker-Checker Approval Rule Builder (for /products/spend-controls-approvals)
export function ApprovalThresholdBuilder({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [amount, setAmount] = useState<number>(65000);
  const [requireFido, setRequireFido] = useState<boolean>(true);

  const requiredChain =
    amount < 10_000
      ? [
          { role: isId ? 'Pembuat (AP Clerk)' : 'Maker (AP Analyst)', status: 'Initiator' },
          { role: isId ? 'Manajer Keuangan' : 'Finance Manager', status: '1-Tier Approval' },
        ]
      : amount < 50_000
        ? [
            { role: isId ? 'Pembuat (AP Clerk)' : 'Maker (AP Analyst)', status: 'Initiator' },
            { role: 'Finance Controller', status: 'Tier 1 Sign-Off' },
            { role: isId ? 'Direktur Keuangan' : 'VP Finance', status: 'Tier 2 Final' },
          ]
        : [
            { role: isId ? 'Pembuat (AP Clerk)' : 'Maker (AP Analyst)', status: 'Initiator' },
            { role: 'Finance Controller', status: 'Tier 1 Sign-Off' },
            {
              role: requireFido ? 'Group CFO + FIDO2 Hardware Key' : 'Group CFO (Biometric MFA)',
              status: 'Tier 2 Executive Release',
            },
          ];

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-[18px] font-bold text-[#0B0F17]">
            {isId ? 'Simulator Matriks Persetujuan Maker-Checker' : 'Maker-Checker Approval Matrix Simulator'}
          </h2>
          <div>
            <div className="mb-1.5 flex justify-between text-[13px]">
              <label htmlFor="approval-wire-amt" className="font-medium text-[#3F4756]">
                {isId ? 'Nominal Pembayaran Vendor (USD)' : 'Outgoing Vendor Wire Amount (USD)'}
              </label>
              <span className="font-ledger font-bold text-[#0B0F17]">${amount.toLocaleString('en-US')}</span>
            </div>
            <input
              id="approval-wire-amt"
              type="range"
              min={1000}
              max={150000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="ledger-range w-full"
            />
            <div className="mt-1 flex justify-between font-ledger text-[11px] text-[#5A6475]">
              <span>$1K</span>
              <span>$10K</span>
              <span>$50K</span>
              <span>$150K</span>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-[13px] font-medium text-[#0B0F17]">
            <input
              type="checkbox"
              checked={requireFido}
              onChange={(e) => setRequireFido(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1D4ED8]"
            />
            <span>
              {isId
                ? 'Wajibkan Kunci Perangkat Keras FIDO2 untuk >= $50.000'
                : 'Enforce FIDO2 Hardware Security Key >= $50,000'}
            </span>
          </label>
        </div>

        <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-5 lg:col-span-7">
          <p className="font-ledger text-[11px] font-semibold uppercase tracking-wider text-[#5A6475]">
            {isId ? 'Rantai Otorisasi Deterministik' : 'Required Authorization Chain'}
          </p>
          <div className="mt-4 space-y-3">
            {requiredChain.map((node, idx) => (
              <div
                key={node.role}
                className="flex items-center justify-between rounded-[6px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-ledger text-[12px] font-bold text-[#1D4ED8]">0{idx + 1}</span>
                  <span className="text-[13px] font-semibold text-[#0B0F17]">{node.role}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-ledger text-[11px] font-medium text-[#047857]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {node.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. ERP Field-Mapping & Webhook JSON Inspector (for /products/accounting-erp-api)
const ERP_MAPPINGS = {
  ACCURATE_ONLINE: {
    label: 'Accurate Online + DJP Coretax',
    glCode: '1102.04 — Bank USD Operasional (PT)',
    fxAccount: '7101.01 — Laba/Rugi Selisih Kurs Terealisasi',
    taxField: 'PPN / PPh 23 Voucher + Kurs KMK Coretax CSV',
    syncCadence: 'Real-Time API Push + Hourly Journal Batch',
  },
  MEKARI_JURNAL: {
    label: 'Mekari Jurnal',
    glCode: '1-10004 — Kas Multi-Mata Uang',
    fxAccount: '8-80001 — Realized FX Gain/Loss',
    taxField: 'Faktur & Bukti Potong Tagging',
    syncCadence: 'Two-Way OAuth 2.0 Webhook Sync',
  },
  NETSUITE: {
    label: 'Oracle NetSuite OneWorld',
    glCode: '1040 — Operating Treasury (Subsidiary SG/US/ID)',
    fxAccount: '6910 — Realized Currency Variance',
    taxField: 'Intercompany Elimination & Department Class',
    syncCadence: 'Native SuiteApp + ISO 20022 CAMT.053',
  },
  XERO: {
    label: 'Xero Multi-Currency',
    glCode: '090 — Meridian Multi-Currency Bank Feed',
    fxAccount: '498 — Realised Currency Gains',
    taxField: 'GST / VAT Code Auto-Match + Receipt PDF',
    syncCadence: 'Direct Bank Feed (15-Min Settlement Sync)',
  },
} as const;

type ErpTab = keyof typeof ERP_MAPPINGS;

export function ErpWebhookInspector({ locale }: { locale: Locale }) {
  const isId = locale === 'id';
  const [erp, setErp] = useState<ErpTab>('ACCURATE_ONLINE');
  const active = ERP_MAPPINGS[erp];

  const webhookSample = `{
  "event": "fx.transfer.settled",
  "idempotency_key": "mrd_2026_1130_84a9",
  "entity_id": "ent_pt_nusantara_id",
  "corridor": "USD_TO_IDR",
  "send_minor_units": "5000000",
  "mid_market_rate": "18390.00",
  "applied_spread_bps": 45,
  "recipient_minor_units": "915362250",
  "erp_target": "${erp}",
  "gl_account": "${active.glCode}",
  "mt103_pdf_url": "https://vault.meridiantreasury.example/mt103/84a9.pdf"
}`;

  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <h2 className="font-display text-[18px] font-bold text-[#0B0F17]">
          {isId ? 'Inspektor Pemetaan Akun ERP & Payload Webhook' : 'ERP Field-Mapping & Signed Webhook Inspector'}
        </h2>
        <div className="flex flex-wrap gap-1 rounded-[6px] bg-[#EEF1F6] p-1">
          {(Object.keys(ERP_MAPPINGS) as ErpTab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setErp(key)}
              className={`h-[34px] rounded-[4px] px-3 text-[12px] font-semibold transition-colors ${
                erp === key ? 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs' : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              {ERP_MAPPINGS[key].label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <dl className="space-y-3 lg:col-span-6">
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
            <dt className="text-[11px] font-medium text-[#5A6475]">
              {isId ? 'Akun Kas / Bank GL' : 'Primary Cash GL Mapping'}
            </dt>
            <dd className="mt-1 font-ledger text-[13px] font-semibold text-[#0B0F17]">{active.glCode}</dd>
          </div>
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
            <dt className="text-[11px] font-medium text-[#5A6475]">
              {isId ? 'Jurnal Selisih Kurs Otomatis' : 'Realized FX Gain/Loss Journal'}
            </dt>
            <dd className="mt-1 font-ledger text-[13px] font-semibold text-[#0B0F17]">{active.fxAccount}</dd>
          </div>
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
            <dt className="text-[11px] font-medium text-[#5A6475]">
              {isId ? 'Dukungan Pajak & Audit' : 'Tax & Reconciliation Pack'}
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0B0F17]">{active.taxField}</dd>
          </div>
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7F8FA] p-3.5">
            <dt className="text-[11px] font-medium text-[#5A6475]">
              {isId ? 'Sinkronisasi' : 'Sync Protocol'}
            </dt>
            <dd className="mt-1 font-ledger text-[12px] text-[#047857]">{active.syncCadence}</dd>
          </div>
        </dl>

        <div className="rounded-[8px] border border-white/12 bg-[#090B0E] p-4 lg:col-span-6">
          <p className="mb-2 font-ledger text-[11px] text-[#34D399]">
            HMAC-SHA256 Signed Webhook · POST /webhooks/treasury
          </p>
          <pre className="overflow-x-auto font-ledger text-[12px] leading-relaxed text-[#CBD5E1]">
            <code>{webhookSample}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
