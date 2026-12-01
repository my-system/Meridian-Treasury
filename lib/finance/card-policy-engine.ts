// lib/finance/card-policy-engine.ts — Deterministic Corporate Card Authorization Engine
import { CurrencyCode, RATE_SCALE, USD_MID_RATES_12 } from './fx-engine';

export type MccPolicyGroup = 'CLOUD_SAAS_ONLY' | 'TRAVEL_AND_ADS' | 'ALL_APPROVED';
export type CurrencyRoutingMode = 'SMART_FX' | 'LOCKED_USD';

export interface CardPolicyRule {
  monthlyLimitUsdCents: number;
  spentThisMonthUsdCents: number;
  singleTxCapUsdCents: number;
  currencyRouting: CurrencyRoutingMode;
  mccLock: MccPolicyGroup;
  isFrozen: boolean;
}

export interface SimulatedCardTx {
  id: string;
  merchant: string;
  mcc: string;
  categoryLabel: string;
  currency: CurrencyCode;
  amountMajor: number;
}

export interface PolicyEvalResult {
  decision: 'APPROVED' | 'DECLINED';
  ruleId:
    | 'ALL_CHECKS_PASSED'
    | 'R1_CARD_FROZEN'
    | 'R2_CURRENCY_LOCK'
    | 'R3_MCC_VIOLATION'
    | 'R4_SINGLE_TX_CAP'
    | 'R5_MONTHLY_LIMIT';
  reason: string;
  fxFeeBps: number;
  walletDebited: string | null;
  usdEquivalentCents: number;
  simulatedLatencyMs: number;
  trace: string[];
}

const MCC_WHITELIST: Record<MccPolicyGroup, ReadonlySet<string>> = {
  CLOUD_SAAS_ONLY: new Set(['7372', '5734', '7379', '4816']),
  TRAVEL_AND_ADS: new Set(['7372', '5734', '7311', '4511', '7011', '4121']),
  ALL_APPROVED: new Set(['7372', '5734', '7379', '4816', '7311', '4511', '7011', '4121', '5812', '5943']),
};

export const DEFAULT_CARD_POLICY: CardPolicyRule = {
  monthlyLimitUsdCents: 2_500_000, // $25,000
  spentThisMonthUsdCents: 1_140_000, // $11,400
  singleTxCapUsdCents: 1_500_000, // $15,000
  currencyRouting: 'SMART_FX',
  mccLock: 'CLOUD_SAAS_ONLY',
  isFrozen: false,
};

export const DEFAULT_WALLET_BALANCES_USD_CENTS: Partial<Record<CurrencyCode, number>> = {
  USD: 18_500_000,
  EUR: 4_200_000,
  SGD: 6_500_000,
  GBP: 1_800_000,
  IDR: 2_500_000,
  JPY: 150_000,
};

export const SAMPLE_CARD_TRANSACTIONS: ReadonlyArray<SimulatedCardTx> = [
  {
    id: 'tx-aws-us',
    merchant: 'AWS Cloud Services',
    mcc: '7372',
    categoryLabel: 'Cloud Infrastructure',
    currency: 'USD',
    amountMajor: 4200,
  },
  {
    id: 'tx-aws-eu',
    merchant: 'AWS EU-Central',
    mcc: '7372',
    categoryLabel: 'Cloud Infrastructure',
    currency: 'EUR',
    amountMajor: 3100,
  },
  {
    id: 'tx-luxury-watch',
    merchant: 'Maison Luxury Watch',
    mcc: '5944',
    categoryLabel: 'Jewelry & Watches',
    currency: 'USD',
    amountMajor: 1800,
  },
  {
    id: 'tx-cloudflare',
    merchant: 'Cloudflare Enterprise',
    mcc: '7372',
    categoryLabel: 'Network Security SaaS',
    currency: 'USD',
    amountMajor: 15000,
  },
  {
    id: 'tx-sg-air',
    merchant: 'Singapore Airlines Corp',
    mcc: '4511',
    categoryLabel: 'Corporate Airfare',
    currency: 'SGD',
    amountMajor: 2450,
  },
  {
    id: 'tx-google-jp',
    merchant: 'Google Workspace Tokyo',
    mcc: '5734',
    categoryLabel: 'Enterprise Software',
    currency: 'JPY',
    amountMajor: 480000,
  },
];

export function evaluateCardAuthorization(
  policy: CardPolicyRule,
  tx: SimulatedCardTx,
  walletBalancesUsdCents: Partial<Record<CurrencyCode, number>>
): PolicyEvalResult {
  const trace: string[] = [];
  const rateVsUsd = Number(USD_MID_RATES_12[tx.currency]) / Number(RATE_SCALE);
  const usdEquivalentCents = Math.round((tx.amountMajor / rateVsUsd) * 100);

  if (policy.isFrozen) {
    return {
      decision: 'DECLINED',
      ruleId: 'R1_CARD_FROZEN',
      fxFeeBps: 0,
      walletDebited: null,
      usdEquivalentCents,
      simulatedLatencyMs: 14,
      trace: ['R1_CARD_FROZEN:FAIL'],
      reason: 'Card is locked via instant Auto-Freeze control.',
    };
  }
  trace.push('R1_ACTIVE:PASS');

  if (policy.currencyRouting === 'LOCKED_USD' && tx.currency !== 'USD') {
    return {
      decision: 'DECLINED',
      ruleId: 'R2_CURRENCY_LOCK',
      fxFeeBps: 0,
      walletDebited: null,
      usdEquivalentCents,
      simulatedLatencyMs: 18,
      trace: [...trace, 'R2_CURRENCY_LOCK:FAIL'],
      reason: `Non-USD charge (${tx.currency}) blocked under LOCKED_USD currency policy.`,
    };
  }
  trace.push('R2_CURRENCY_ROUTING:PASS');

  if (!MCC_WHITELIST[policy.mccLock].has(tx.mcc)) {
    return {
      decision: 'DECLINED',
      ruleId: 'R3_MCC_VIOLATION',
      fxFeeBps: 0,
      walletDebited: null,
      usdEquivalentCents,
      simulatedLatencyMs: 22,
      trace: [...trace, 'R3_MCC_WHITELIST:FAIL'],
      reason: `MCC ${tx.mcc} (${tx.categoryLabel}) prohibited under ${policy.mccLock}.`,
    };
  }
  trace.push('R3_MCC_WHITELIST:PASS');

  if (usdEquivalentCents > policy.singleTxCapUsdCents) {
    return {
      decision: 'DECLINED',
      ruleId: 'R4_SINGLE_TX_CAP',
      fxFeeBps: 0,
      walletDebited: null,
      usdEquivalentCents,
      simulatedLatencyMs: 25,
      trace: [...trace, 'R4_SINGLE_TX_CAP:FAIL'],
      reason: `Single charge ($${(usdEquivalentCents / 100).toLocaleString('en-US')}) exceeds per-transaction cap.`,
    };
  }
  trace.push('R4_SINGLE_TX_CAP:PASS');

  if (policy.spentThisMonthUsdCents + usdEquivalentCents > policy.monthlyLimitUsdCents) {
    const remaining = Math.max(0, policy.monthlyLimitUsdCents - policy.spentThisMonthUsdCents) / 100;
    return {
      decision: 'DECLINED',
      ruleId: 'R5_MONTHLY_LIMIT',
      fxFeeBps: 0,
      walletDebited: null,
      usdEquivalentCents,
      simulatedLatencyMs: 29,
      trace: [...trace, 'R5_MONTHLY_LIMIT:FAIL'],
      reason: `Exceeds remaining monthly limit ($${remaining.toLocaleString('en-US')}).`,
    };
  }
  trace.push('R5_MONTHLY_LIMIT:PASS');

  const nativeAvailable = walletBalancesUsdCents[tx.currency] ?? 0;
  const useLikeForLike = nativeAvailable >= usdEquivalentCents;
  const walletDebited = useLikeForLike ? `${tx.currency}_WALLET (Like-for-Like)` : 'USD_FALLBACK (Auto-FX)';
  const fxFeeBps = useLikeForLike ? 0 : 35;

  return {
    decision: 'APPROVED',
    ruleId: 'ALL_CHECKS_PASSED',
    fxFeeBps,
    walletDebited,
    usdEquivalentCents,
    simulatedLatencyMs: 34,
    trace: [...trace, `WALLET:${walletDebited}`],
    reason: `Authorized ${tx.merchant} (${tx.currency} ${tx.amountMajor.toLocaleString('en-US')}) via ${walletDebited}.`,
  };
}
