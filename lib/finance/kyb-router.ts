// lib/finance/kyb-router.ts — Deterministic Tier Routing, KYB Checklist & FNV-1a Ref Generator

export type JurisdictionCode = 'ID' | 'SG' | 'US' | 'UK' | 'AU' | 'EU';
export type AccountTier = 'GROWTH' | 'SCALE' | 'ENTERPRISE_TREASURY';

export interface KybRoutingInput {
  jurisdiction: JurisdictionCode;
  entityName: string;
  entityType: string;
  monthlyFxVolumeUsd: number;
  idleCashUsd: number;
  entityCount: number;
  erpStack: string[];
  teamSize: number;
}

export interface KybDocumentItem {
  code: string;
  label: string;
  mandatory: boolean;
  statutoryNote: string;
}

export interface KybReadinessDossier {
  referenceId: string;
  recommendedTier: AccountTier;
  indicativeMajorFxBps: number;
  indicativeIdrFxBps: number;
  estimatedApprovalSla: string;
  routeToTreasurySpecialist: boolean;
  statutoryFramework: string;
  requiredDocuments: ReadonlyArray<KybDocumentItem>;
}

const CROCKFORD_32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateDeterministicRefId(
  jurisdiction: string,
  entityName: string,
  tier: AccountTier,
  year = 2026
): string {
  const payload = `${jurisdiction}|${entityName.trim().toUpperCase()}|${tier}|${year}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 4; i++) {
    code = CROCKFORD_32[hash & 31] + code;
    hash >>>= 5;
  }
  return `TRZ-${year}-${code}`;
}

export const JURISDICTION_DOCS: Record<
  JurisdictionCode,
  { framework: string; entityTypes: string[]; docs: KybReadinessDossier['requiredDocuments'] }
> = {
  ID: {
    framework: 'Bank Indonesia PJP Partner & Perpres No. 13/2018 (Pemilik Manfaat >25%)',
    entityTypes: ['PT (Perseroan Terbatas)', 'PT PMA (Foreign Investment)', 'CV / Firma'],
    docs: [
      {
        code: 'ID_NIB',
        label: 'Nomor Induk Berusaha (NIB — OSS RBA)',
        mandatory: true,
        statutoryNote: 'Verifies active KBLI business classification',
      },
      {
        code: 'ID_AKTA',
        label: 'Akta Pendirian & Akta Perubahan Terakhir',
        mandatory: true,
        statutoryNote: 'Confirms current Board of Directors & share cap table',
      },
      {
        code: 'ID_SK',
        label: 'SK Pengesahan Kemenkumham (AHU)',
        mandatory: true,
        statutoryNote: 'Legal entity ratification & latest notification',
      },
      {
        code: 'ID_NPWP',
        label: 'NPWP Badan (16-Digit / Coretax Matched)',
        mandatory: true,
        statutoryNote: 'Corporate tax identity verification',
      },
      {
        code: 'ID_UBO',
        label: 'KTP/Paspor Direksi & Deklarasi Pemilik Manfaat (>25%)',
        mandatory: true,
        statutoryNote: 'Mandatory under Perpres No. 13 Tahun 2018',
      },
    ],
  },
  SG: {
    framework: 'MAS Payment Services Act 2019 (AML/CFT) & ACRA RORC',
    entityTypes: ['Private Limited (Pte. Ltd.)', 'Limited Liability Partnership (LLP)', 'Singapore Branch'],
    docs: [
      {
        code: 'SG_ACRA',
        label: 'ACRA BizFile+ Business Profile (< 3 months old)',
        mandatory: true,
        statutoryNote: 'Verifies UEN, directors & shareholding',
      },
      {
        code: 'SG_CONST',
        label: 'Company Constitution (M&AA)',
        mandatory: true,
        statutoryNote: 'Confirms signatory authority',
      },
      {
        code: 'SG_RORC',
        label: 'Register of Registrable Controllers (>25% UBO)',
        mandatory: true,
        statutoryNote: 'ACRA beneficial ownership verification',
      },
      {
        code: 'SG_ID',
        label: 'NRIC / Passport & Proof of Address (Directors & UBOs)',
        mandatory: true,
        statutoryNote: 'MAS customer due diligence KYC',
      },
    ],
  },
  US: {
    framework: 'FinCEN CDD Rule (31 CFR 1010.230 — 25%+ Equity & Control Prong)',
    entityTypes: ['Delaware C-Corp', 'Multi-Member LLC', 'Single-Member LLC'],
    docs: [
      {
        code: 'US_INC',
        label: 'Certificate of Incorporation / Formation (e.g., Delaware)',
        mandatory: true,
        statutoryNote: 'CIP entity verification',
      },
      {
        code: 'US_EIN',
        label: 'IRS EIN Confirmation Letter (CP-575 or 147C)',
        mandatory: true,
        statutoryNote: 'Federal taxpayer ID verification',
      },
      {
        code: 'US_GOV',
        label: 'Bylaws / Operating Agreement & Cap Table',
        mandatory: true,
        statutoryNote: 'Confirms >=25% beneficial owners',
      },
      {
        code: 'US_ADDR',
        label: 'US Physical Operating Address Proof (Non-PO Box)',
        mandatory: true,
        statutoryNote: 'Required by Member FDIC partner banks',
      },
      {
        code: 'US_CDD',
        label: 'Gov ID for All >=25% UBOs + 1 Control Person',
        mandatory: true,
        statutoryNote: '31 CFR 1010.230 (unchanged by 2026 CTA BOI domestic exemption)',
      },
    ],
  },
  UK: {
    framework: 'UK Money Laundering Regulations & Companies House PSC Register',
    entityTypes: ['Private Limited Company (Ltd)', 'LLP'],
    docs: [
      {
        code: 'UK_CH',
        label: 'Certificate of Incorporation & Companies House Extract',
        mandatory: true,
        statutoryNote: 'Active company registration check',
      },
      {
        code: 'UK_PSC',
        label: 'Persons with Significant Control (>25%) & Director IDs',
        mandatory: true,
        statutoryNote: 'UK AML/KYC verification',
      },
    ],
  },
  AU: {
    framework: 'AUSTRAC AML/CTF Act & ASIC Company Extract',
    entityTypes: ['Proprietary Limited (Pty Ltd)', 'Australian Branch'],
    docs: [
      {
        code: 'AU_ASIC',
        label: 'ASIC Current Company Extract (ACN / ABN)',
        mandatory: true,
        statutoryNote: 'Entity standing & officeholders',
      },
      {
        code: 'AU_UBO',
        label: 'Beneficial Owner (>=25%) Verification & Director IDs',
        mandatory: true,
        statutoryNote: 'AUSTRAC customer due diligence',
      },
    ],
  },
  EU: {
    framework: 'EU AMLD / AMLR Beneficial Ownership (>=25% from Jul 2027) & Commercial Registry',
    entityTypes: ['B.V. (Netherlands)', 'GmbH (Germany)', 'SAS (France)', 'DAC (Ireland)'],
    docs: [
      {
        code: 'EU_REG',
        label: 'Commercial Register Extract (< 3 months) & VAT ID',
        mandatory: true,
        statutoryNote: 'Legal standing verification',
      },
      {
        code: 'EU_UBO',
        label: 'National UBO Registry Extract & Managing Director IDs',
        mandatory: true,
        statutoryNote: 'EU beneficial ownership cascade',
      },
    ],
  },
};

export function evaluateKybEligibility(input: KybRoutingInput): KybReadinessDossier {
  const isEnterprise =
    input.monthlyFxVolumeUsd >= 250_000 || input.idleCashUsd >= 5_000_000 || input.entityCount >= 3;
  const isScale =
    !isEnterprise &&
    (input.monthlyFxVolumeUsd >= 50_000 || input.idleCashUsd >= 500_000 || input.teamSize >= 15);

  const recommendedTier: AccountTier = isEnterprise
    ? 'ENTERPRISE_TREASURY'
    : isScale
      ? 'SCALE'
      : 'GROWTH';
  const indicativeMajorFxBps = isEnterprise ? 25 : isScale ? 35 : 45;
  const indicativeIdrFxBps = isEnterprise ? 35 : isScale ? 45 : 55;
  const estimatedApprovalSla = isEnterprise
    ? 'Priority Underwriting (1 Business Day + Dedicated Specialist)'
    : input.jurisdiction === 'ID'
      ? '2–3 Business Days (OSS/AHU Verification)'
      : '1–2 Business Days';

  const spec = JURISDICTION_DOCS[input.jurisdiction];
  return {
    referenceId: generateDeterministicRefId(input.jurisdiction, input.entityName, recommendedTier),
    recommendedTier,
    indicativeMajorFxBps,
    indicativeIdrFxBps,
    estimatedApprovalSla,
    routeToTreasurySpecialist: isEnterprise,
    statutoryFramework: spec.framework,
    requiredDocuments: spec.docs,
  };
}
