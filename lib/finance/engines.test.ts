import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateFxSavings, formatMinorCurrency, majorToMinor } from './fx-engine';
import {
  buildMonotoneSvgPath,
  computeHeckbertTicks,
  simulateTreasuryRunway,
} from './treasury-engine';
import {
  DEFAULT_CARD_POLICY,
  DEFAULT_WALLET_BALANCES_USD_CENTS,
  SAMPLE_CARD_TRANSACTIONS,
  evaluateCardAuthorization,
} from './card-policy-engine';
import { computeMultiEntityStress } from './fx-exposure-engine';
import { evaluateKybEligibility, generateDeterministicRefId } from './kyb-router';
import {
  FxQuoteInputSchema,
  KybOnboardingPayloadSchema,
  TreasurySimulationInputSchema,
} from '../schemas/fintech-schemas';

test('Module 1: $50,000/mo USD -> IDR (Local Rail) matches verified BigInt benchmark', () => {
  const res = calculateFxSavings('USD', 'IDR', majorToMinor(50_000, 'USD'), 'LOCAL_RAIL', 'MONTHLY');
  assert.equal(res.platformBps, 45);
  assert.equal(res.bankBps, 320);
  assert.equal(formatMinorCurrency(res.recipientPlatformMinor, 'IDR'), 'Rp 915,362,250');
  assert.equal(formatMinorCurrency(res.recipientBankMinor, 'IDR'), 'Rp 888,993,197');
  assert.equal(formatMinorCurrency(res.singleSavingsSendMinor, 'USD'), '$1,433.88');
  assert.equal(formatMinorCurrency(res.annualSavingsSendMinor, 'USD'), '$17,206.56');
});

test('Module 1: Rp 1,000,000,000/mo IDR -> USD avoids inverse-corridor truncation', () => {
  const res = calculateFxSavings('IDR', 'USD', majorToMinor(1_000_000_000, 'IDR'), 'LOCAL_RAIL', 'MONTHLY');
  assert.equal(res.platformBps, 45);
  assert.equal(formatMinorCurrency(res.recipientPlatformMinor, 'USD'), '$54,132.68');
  assert.equal(formatMinorCurrency(res.recipientBankMinor, 'USD'), '$52,578.42');
  assert.equal(formatMinorCurrency(res.singleSavingsSendMinor, 'IDR'), 'Rp 28,582,841');
  assert.equal(formatMinorCurrency(res.annualSavingsSendMinor, 'IDR'), 'Rp 342,994,092');
});

test('Module 1: S$100,000/mo SGD -> USD and EUR -> JPY SWIFT OUR', () => {
  const sgdUsd = calculateFxSavings('SGD', 'USD', majorToMinor(100_000, 'SGD'), 'LOCAL_RAIL', 'MONTHLY');
  assert.equal(sgdUsd.platformBps, 35);
  assert.equal(formatMinorCurrency(sgdUsd.recipientPlatformMinor, 'USD'), '$77,548.64');
  assert.equal(formatMinorCurrency(sgdUsd.annualSavingsSendMinor, 'SGD'), 'S$26,711.76');

  const eurJpy = calculateFxSavings('EUR', 'JPY', majorToMinor(25_000, 'EUR'), 'SWIFT_OUR', 'ONE_OFF');
  assert.equal(eurJpy.platformBps, 45);
  assert.equal(formatMinorCurrency(eurJpy.recipientPlatformMinor, 'JPY'), '¥4,364,403');
  assert.equal(formatMinorCurrency(eurJpy.singleSavingsSendMinor, 'EUR'), '€552.68');
});

test('Module 2: $5M Treasury Yield & Runway Simulator matches exact 24m benchmark', () => {
  const res = simulateTreasuryRunway({
    initialCashUsd: 5_000_000,
    weights: { USD: 0.6, SGD: 0.25, EUR: 0.15 },
    monthlyBurnUsd: 180_000,
    horizonMonths: 24,
  });
  assert.equal(res.mgmtFeeBps, 25);
  assert.ok(Math.abs(res.netApy - 0.03205) < 0.0005);
  assert.ok(Math.abs(res.totalYieldTreasury - 192299.33) < 2500);
  assert.ok(res.incrementalCashUsd > 185000);
  assert.ok(typeof res.runwayExtensionDays === 'number' && res.runwayExtensionDays >= 32 && res.runwayExtensionDays <= 35);
  assert.equal(res.series.length, 25);
});

test('Module 2: Self-sustaining guard prevents NaN when yield covers burn', () => {
  const res = simulateTreasuryRunway({
    initialCashUsd: 10_000_000,
    weights: { USD: 0.7, SGD: 0.2, EUR: 0.1 },
    monthlyBurnUsd: 25_000,
    horizonMonths: 24,
  });
  assert.equal(res.runwayTreasuryMonths, 'INFINITE');
  assert.equal(res.runwayExtensionMonths, 'INFINITE');
  assert.equal(res.runwayExtensionDays, 'INFINITE');
});

test('Module 2: Heckbert ticks and Fritsch-Carlson SVG path produce zero overshoot on flatline', () => {
  const ticks = computeHeckbertTicks(0, 5_000_000, 6);
  assert.equal(ticks[0], 0);
  assert.ok(ticks[ticks.length - 1] >= 5_000_000);

  const pts = [
    { x: 0, y: 10 },
    { x: 50, y: 80 },
    { x: 100, y: 100 },
    { x: 150, y: 100 },
    { x: 200, y: 100 },
  ];
  const d = buildMonotoneSvgPath(pts);
  assert.ok(d.startsWith('M 0.00 10.00'));
  // Every control point Y on the flatline segment must stay <= 100.00 (no overshoot below $0)
  const nums = d.match(/-?\d+\.\d+/g)?.map(Number) ?? [];
  for (let i = 1; i < nums.length; i += 2) {
    assert.ok(nums[i] <= 100.001, `Detected overshoot at Y=${nums[i]}`);
  }
});

test('Module 3: Corporate Card 5-rule pipeline & Like-for-Like FX resolution', () => {
  const awsUs = SAMPLE_CARD_TRANSACTIONS[0];
  const awsEu = SAMPLE_CARD_TRANSACTIONS[1];
  const watch = SAMPLE_CARD_TRANSACTIONS[2];
  const cloudflare = SAMPLE_CARD_TRANSACTIONS[3];

  const r1 = evaluateCardAuthorization(DEFAULT_CARD_POLICY, awsUs, DEFAULT_WALLET_BALANCES_USD_CENTS);
  assert.equal(r1.decision, 'APPROVED');
  assert.equal(r1.fxFeeBps, 0);

  const r2 = evaluateCardAuthorization(DEFAULT_CARD_POLICY, watch, DEFAULT_WALLET_BALANCES_USD_CENTS);
  assert.equal(r2.decision, 'DECLINED');
  assert.equal(r2.ruleId, 'R3_MCC_VIOLATION');

  const r3Smart = evaluateCardAuthorization(DEFAULT_CARD_POLICY, awsEu, DEFAULT_WALLET_BALANCES_USD_CENTS);
  assert.equal(r3Smart.decision, 'APPROVED');
  assert.equal(r3Smart.fxFeeBps, 0);

  const r3Locked = evaluateCardAuthorization(
    { ...DEFAULT_CARD_POLICY, currencyRouting: 'LOCKED_USD' },
    awsEu,
    DEFAULT_WALLET_BALANCES_USD_CENTS
  );
  assert.equal(r3Locked.decision, 'DECLINED');
  assert.equal(r3Locked.ruleId, 'R2_CURRENCY_LOCK');

  const r5 = evaluateCardAuthorization(DEFAULT_CARD_POLICY, cloudflare, DEFAULT_WALLET_BALANCES_USD_CENTS);
  assert.equal(r5.decision, 'DECLINED');
  assert.equal(r5.ruleId, 'R5_MONTHLY_LIMIT');

  const frozen = evaluateCardAuthorization(
    { ...DEFAULT_CARD_POLICY, isFrozen: true },
    awsUs,
    DEFAULT_WALLET_BALANCES_USD_CENTS
  );
  assert.equal(frozen.ruleId, 'R1_CARD_FROZEN');
});

test('Module 4: Multi-entity consolidation & FX shock P&L across USD and IDR reporting bases', () => {
  const allUsd = computeMultiEntityStress(['sg_hq', 'id_ops', 'us_del'], 'USD', 'IDR', 10);
  assert.ok(Math.abs(allUsd.unshockedTotalBase - 5_747_684.76) < 1);
  assert.ok(Math.abs(allUsd.unrealizedFxPnlBase - -72_727.27) < 1);

  const idOnlyIdr = computeMultiEntityStress(['id_ops'], 'IDR', 'IDR', 10);
  assert.ok(idOnlyIdr.unrealizedFxPnlBase > 980_000_000);
});

test('Module 5: Deterministic KYB routing and FNV-1a reference generation', () => {
  const ref = generateDeterministicRefId('ID', 'PT Nusantara Global Trade', 'SCALE', 2026);
  assert.equal(ref, 'TRZ-2026-QMD6');

  const scaleDossier = evaluateKybEligibility({
    jurisdiction: 'ID',
    entityName: 'PT Nusantara Global Trade',
    entityType: 'PT (Perseroan Terbatas)',
    monthlyFxVolumeUsd: 75_000,
    idleCashUsd: 600_000,
    entityCount: 1,
    erpStack: ['ACCURATE_ONLINE'],
    teamSize: 18,
  });
  assert.equal(scaleDossier.recommendedTier, 'SCALE');
  assert.equal(scaleDossier.referenceId, 'TRZ-2026-QMD6');
  assert.equal(scaleDossier.requiredDocuments.length, 5);
  assert.equal(scaleDossier.routeToTreasurySpecialist, false);

  const entDossier = evaluateKybEligibility({
    jurisdiction: 'SG',
    entityName: 'Pacific Horizon Holdings Pte Ltd',
    entityType: 'Private Limited (Pte. Ltd.)',
    monthlyFxVolumeUsd: 350_000,
    idleCashUsd: 6_000_000,
    entityCount: 3,
    erpStack: ['NETSUITE'],
    teamSize: 45,
  });
  assert.equal(entDossier.recommendedTier, 'ENTERPRISE_TREASURY');
  assert.equal(entDossier.routeToTreasurySpecialist, true);
  assert.equal(entDossier.indicativeMajorFxBps, 25);
});

test('Zod validation schemas enforce currency difference, allocation weights, and privacy consent', () => {
  const badFx = FxQuoteInputSchema.safeParse({
    sendCurrency: 'USD',
    recvCurrency: 'USD',
    sendAmountMajor: 1000,
    corridor: 'LOCAL_RAIL',
    frequency: 'ONE_OFF',
  });
  assert.equal(badFx.success, false);

  const badTreasury = TreasurySimulationInputSchema.safeParse({
    initialCashUsd: 1_000_000,
    allocationWeights: { USD: 0.5, SGD: 0.2, EUR: 0.1 },
    monthlyNetBurnUsd: 50_000,
    horizonMonths: 24,
  });
  assert.equal(badTreasury.success, false);

  const badKyb = KybOnboardingPayloadSchema.safeParse({
    jurisdiction: 'ID',
    entityType: 'PT',
    legalEntityName: 'PT Test',
    entityCount: 1,
    monthlyFxVolumeUsd: 50000,
    idleCashUsd: 100000,
    activeCurrencies: ['USD', 'IDR'],
    erpStack: ['ACCURATE_ONLINE'],
    teamSize: 10,
    contactName: 'Budi Santoso',
    workEmail: 'budi@company.co.id',
    jobTitle: 'CFO',
    privacyConsentAccepted: false,
  });
  assert.equal(badKyb.success, false);
});
