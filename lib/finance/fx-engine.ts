// lib/finance/fx-engine.ts — Pure BigInt 10^12 Fixed-Point FX Comparator (Zero Float Drift)

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'SGD' | 'IDR' | 'AUD' | 'JPY';
export type CorridorType = 'LOCAL_RAIL' | 'SWIFT_OUR';
export type TransferFreq = 'ONE_OFF' | 'MONTHLY';

export const CURRENCIES: readonly CurrencyCode[] = ['USD', 'EUR', 'GBP', 'SGD', 'IDR', 'AUD', 'JPY'] as const;

export const RATE_SCALE = 1_000_000_000_000n; // 10^12 eliminates IDR->USD truncation
const BPS_DIVISOR = 10_000n;

export const MINOR_SCALE: Record<CurrencyCode, bigint> = {
  USD: 100n,
  EUR: 100n,
  GBP: 100n,
  SGD: 100n,
  AUD: 100n,
  IDR: 1n,
  JPY: 1n,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; decimals: number; nameEn: string; nameId: string; localRail: string }
> = {
  USD: { symbol: '$', decimals: 2, nameEn: 'US Dollar', nameId: 'Dolar AS', localRail: 'ACH / Fedwire' },
  EUR: { symbol: '€', decimals: 2, nameEn: 'Euro', nameId: 'Euro', localRail: 'SEPA Instant' },
  GBP: { symbol: '£', decimals: 2, nameEn: 'British Pound', nameId: 'Poundsterling', localRail: 'UK Faster Payments' },
  SGD: { symbol: 'S$', decimals: 2, nameEn: 'Singapore Dollar', nameId: 'Dolar Singapura', localRail: 'SG FAST / GIRO' },
  IDR: { symbol: 'Rp ', decimals: 0, nameEn: 'Indonesian Rupiah', nameId: 'Rupiah Indonesia', localRail: 'BI-FAST / Local' },
  AUD: { symbol: 'A$', decimals: 2, nameEn: 'Australian Dollar', nameId: 'Dolar Australia', localRail: 'AU NPP / BSB' },
  JPY: { symbol: '¥', decimals: 0, nameEn: 'Japanese Yen', nameId: 'Yen Jepang', localRail: 'JP Zengin' },
};

// Late-Nov 2026 Mid-Market Benchmarks vs. 1 USD (scaled by 10^12)
export const USD_MID_RATES_12: Record<CurrencyCode, bigint> = {
  USD: 1_000_000_000_000n,
  EUR: 909_090_909_091n,      // EUR/USD 1.1000
  GBP: 758_725_341_426n,      // GBP/USD 1.3180
  SGD: 1_285_000_000_000n,    // USD/SGD 1.2850
  AUD: 1_470_588_235_294n,    // AUD/USD 0.6800
  IDR: 18_390_000_000_000_000n, // USD/IDR 18,390
  JPY: 159_510_000_000_000n,  // USD/JPY 159.51
};

export function divRoundHalfUp(num: bigint, den: bigint): bigint {
  if (den === 0n) throw new RangeError('Division by zero');
  return num >= 0n ? (num + den / 2n) / den : -((-num + den / 2n) / den);
}

export function majorToMinor(amountMajor: number, currency: CurrencyCode): bigint {
  if (!Number.isFinite(amountMajor) || amountMajor <= 0) return 0n;
  const decimals = CURRENCY_META[currency].decimals;
  const factor = decimals === 0 ? 1 : 100;
  return BigInt(Math.round(amountMajor * factor));
}

export function formatMinorCurrency(minor: bigint, currency: CurrencyCode): string {
  const { symbol, decimals } = CURRENCY_META[currency];
  const isNeg = minor < 0n;
  const abs = isNeg ? -minor : minor;
  const sign = isNeg ? '-' : '';

  if (decimals === 0) {
    const intStr = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${sign}${symbol}${intStr}`;
  }

  const whole = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, '0');
  const intStr = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${symbol}${intStr}.${frac}`;
}

export function formatScaledRate(rate12: bigint): string {
  const num = Number(rate12) / Number(RATE_SCALE);
  if (num >= 1000) return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (num >= 10) return num.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  if (num >= 0.01) return num.toLocaleString('en-US', { minimumFractionDigits: 6, maximumFractionDigits: 6 });
  return num.toLocaleString('en-US', { minimumFractionDigits: 8, maximumFractionDigits: 8 });
}

export interface FxComparisonOutput {
  sendCurrency: CurrencyCode;
  recvCurrency: CurrencyCode;
  midRateScaled12: bigint;
  platformRateScaled12: bigint;
  bankRateScaled12: bigint;
  platformBps: number;
  bankBps: number;
  platformRailFeeSendMinor: bigint;
  bankWireFeeSendMinor: bigint;
  bankLiftingFeeRecvMinor: bigint;
  recipientPlatformMinor: bigint;
  recipientBankMinor: bigint;
  recipientDeltaMinor: bigint;
  singleSavingsSendMinor: bigint;
  annualSavingsSendMinor: bigint;
}

export function calculateFxSavings(
  sendCcy: CurrencyCode,
  recvCcy: CurrencyCode,
  sendMinor: bigint,
  corridor: CorridorType,
  frequency: TransferFreq
): FxComparisonOutput {
  if (sendMinor <= 0n || sendCcy === recvCcy) {
    return {
      sendCurrency: sendCcy,
      recvCurrency: recvCcy,
      midRateScaled12: RATE_SCALE,
      platformRateScaled12: RATE_SCALE,
      bankRateScaled12: RATE_SCALE,
      platformBps: 0,
      bankBps: 0,
      platformRailFeeSendMinor: 0n,
      bankWireFeeSendMinor: 0n,
      bankLiftingFeeRecvMinor: 0n,
      recipientPlatformMinor: sendMinor,
      recipientBankMinor: sendMinor,
      recipientDeltaMinor: 0n,
      singleSavingsSendMinor: 0n,
      annualSavingsSendMinor: 0n,
    };
  }

  const sScale = MINOR_SCALE[sendCcy];
  const rScale = MINOR_SCALE[recvCcy];
  const rMid12 = divRoundHalfUp(USD_MID_RATES_12[recvCcy] * RATE_SCALE, USD_MID_RATES_12[sendCcy]);

  const usdEquivMajor = (sendMinor * RATE_SCALE) / (sScale * USD_MID_RATES_12[sendCcy]);
  const isMajor = sendCcy !== 'IDR' && recvCcy !== 'IDR';

  const platBpsNum =
    usdEquivMajor >= 250_000n
      ? isMajor
        ? 25
        : 35
      : usdEquivMajor >= 50_000n
        ? isMajor
          ? 35
          : 45
        : isMajor
          ? 45
          : 55;
  const bankBpsNum = isMajor ? 250 : 320;

  const rPlat12 = divRoundHalfUp(rMid12 * (BPS_DIVISOR - BigInt(platBpsNum)), BPS_DIVISOR);
  const rBank12 = divRoundHalfUp(rMid12 * (BPS_DIVISOR - BigInt(bankBpsNum)), BPS_DIVISOR);

  const platFeeUsdCents = corridor === 'LOCAL_RAIL' ? 0n : 1500n;
  const bankWireUsdCents = 3500n;
  const bankLiftUsdCents = 2500n;

  const platformRailFeeSendMinor = divRoundHalfUp(
    platFeeUsdCents * sScale * USD_MID_RATES_12[sendCcy],
    100n * RATE_SCALE
  );
  const bankWireFeeSendMinor = divRoundHalfUp(
    bankWireUsdCents * sScale * USD_MID_RATES_12[sendCcy],
    100n * RATE_SCALE
  );
  const bankLiftingFeeRecvMinor = divRoundHalfUp(
    bankLiftUsdCents * rScale * USD_MID_RATES_12[recvCcy],
    100n * RATE_SCALE
  );

  const netSendPlat = sendMinor > platformRailFeeSendMinor ? sendMinor - platformRailFeeSendMinor : 0n;
  const netSendBank = sendMinor > bankWireFeeSendMinor ? sendMinor - bankWireFeeSendMinor : 0n;

  const recipientPlatformMinor = divRoundHalfUp(netSendPlat * rPlat12 * rScale, sScale * RATE_SCALE);
  const recipientBankGross = divRoundHalfUp(netSendBank * rBank12 * rScale, sScale * RATE_SCALE);
  const recipientBankMinor =
    recipientBankGross > bankLiftingFeeRecvMinor ? recipientBankGross - bankLiftingFeeRecvMinor : 0n;

  const recipientDeltaMinor = recipientPlatformMinor - recipientBankMinor;
  const singleSavingsSendMinor = divRoundHalfUp(recipientDeltaMinor * sScale * RATE_SCALE, rScale * rMid12);
  const annualSavingsSendMinor = singleSavingsSendMinor * (frequency === 'MONTHLY' ? 12n : 1n);

  return {
    sendCurrency: sendCcy,
    recvCurrency: recvCcy,
    midRateScaled12: rMid12,
    platformRateScaled12: rPlat12,
    bankRateScaled12: rBank12,
    platformBps: platBpsNum,
    bankBps: bankBpsNum,
    platformRailFeeSendMinor,
    bankWireFeeSendMinor,
    bankLiftingFeeRecvMinor,
    recipientPlatformMinor,
    recipientBankMinor,
    recipientDeltaMinor,
    singleSavingsSendMinor,
    annualSavingsSendMinor,
  };
}
