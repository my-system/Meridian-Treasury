// lib/schemas/fintech-schemas.ts — Complete Zod Validation & TypeScript Contracts
import { z } from 'zod';

export const CurrencyCodeSchema = z.enum(['USD', 'EUR', 'GBP', 'SGD', 'IDR', 'AUD', 'JPY']);
export const JurisdictionSchema = z.enum(['ID', 'SG', 'US', 'UK', 'AU', 'EU']);

export const CurrencyAccountSchema = z.object({
  id: z.string().uuid(),
  entityId: z.string().min(2),
  currency: CurrencyCodeSchema,
  balanceMinorUnits: z.bigint().nonnegative(),
  localRailName: z.enum([
    'ACH / Fedwire',
    'SEPA Instant',
    'UK Faster Payments',
    'SG FAST / GIRO',
    'ID BI-FAST / Local',
    'AU NPP / BSB',
    'JP Zengin',
  ]),
  accountIdentifier: z.string().min(6),
  swiftBic: z.string().regex(/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/),
  custodyRegime: z.enum(['US_FDIC_SWEEP', 'SG_MAS_S23_TRUST', 'ID_BI_PJP_PARTNER', 'UK_FCA_SAFEGUARDED']),
  status: z.enum(['ACTIVE', 'PENDING_KYB', 'RESTRICTED']),
});
export type CurrencyAccount = z.infer<typeof CurrencyAccountSchema>;

export const FxQuoteInputSchema = z
  .object({
    sendCurrency: CurrencyCodeSchema,
    recvCurrency: CurrencyCodeSchema,
    sendAmountMajor: z.number().positive().max(100_000_000_000),
    corridor: z.enum(['LOCAL_RAIL', 'SWIFT_OUR']),
    frequency: z.enum(['ONE_OFF', 'MONTHLY']),
  })
  .refine((d) => d.sendCurrency !== d.recvCurrency, {
    message: 'Send and receive currencies must differ',
    path: ['recvCurrency'],
  });
export type FxQuoteInput = z.infer<typeof FxQuoteInputSchema>;

export const TreasurySimulationInputSchema = z.object({
  initialCashUsd: z.number().min(50_000).max(100_000_000),
  allocationWeights: z
    .object({
      USD: z.number().min(0).max(1),
      SGD: z.number().min(0).max(1),
      EUR: z.number().min(0).max(1),
    })
    .refine((w) => Math.abs(w.USD + w.SGD + w.EUR - 1) < 0.001, {
      message: 'Currency allocation weights must sum to 100%',
    }),
  monthlyNetBurnUsd: z.number().min(0).max(10_000_000),
  horizonMonths: z.union([z.literal(12), z.literal(24), z.literal(36)]),
});
export type TreasurySimulationInput = z.infer<typeof TreasurySimulationInputSchema>;

export const CardPolicyRuleSchema = z.object({
  monthlyLimitUsdCents: z.number().int().min(500_000).max(10_000_000),
  spentThisMonthUsdCents: z.number().int().nonnegative(),
  singleTxCapUsdCents: z.number().int().min(50_000),
  currencyRouting: z.enum(['SMART_FX', 'LOCKED_USD']),
  mccLock: z.enum(['CLOUD_SAAS_ONLY', 'TRAVEL_AND_ADS', 'ALL_APPROVED']),
  isFrozen: z.boolean(),
});
export type CardPolicyRuleInput = z.infer<typeof CardPolicyRuleSchema>;

export const SimulatedCardTxSchema = z.object({
  id: z.string().min(3),
  merchant: z.string().min(2).max(80),
  mcc: z.string().regex(/^\d{4}$/, 'MCC must be a 4-digit ISO 18245 code'),
  categoryLabel: z.string().min(2),
  currency: CurrencyCodeSchema,
  amountMajor: z.number().positive().max(10_000_000),
});
export type SimulatedCardTxInput = z.infer<typeof SimulatedCardTxSchema>;

export const KybOnboardingPayloadSchema = z.object({
  jurisdiction: JurisdictionSchema,
  entityType: z.string().min(2).max(60),
  legalEntityName: z.string().trim().min(2).max(120),
  entityCount: z.number().int().min(1).max(50).default(1),
  monthlyFxVolumeUsd: z.number().nonnegative(),
  idleCashUsd: z.number().nonnegative(),
  activeCurrencies: z.array(CurrencyCodeSchema).min(1),
  erpStack: z
    .array(
      z.enum([
        'XERO',
        'QUICKBOOKS',
        'NETSUITE',
        'ACCURATE_ONLINE',
        'MEKARI_JURNAL',
        'SAP_B1',
        'ODOO',
        'OTHER',
      ])
    )
    .min(1),
  teamSize: z.number().int().min(1).max(10_000),
  contactName: z.string().trim().min(2).max(80),
  workEmail: z.string().trim().email(),
  jobTitle: z.string().trim().min(2).max(60),
  privacyConsentAccepted: z.boolean().refine((v) => v === true, {
    message: 'Explicit privacy & data-processing consent is required under UU PDP / PDPA / GDPR',
  }),
});
export type KybOnboardingPayload = z.infer<typeof KybOnboardingPayloadSchema>;
