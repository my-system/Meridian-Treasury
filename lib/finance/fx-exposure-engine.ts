// lib/finance/fx-exposure-engine.ts — Multi-Entity Consolidation & FX Shock Engine

export type ExposureCcy = 'USD' | 'SGD' | 'EUR' | 'IDR';

export interface EntityLedger {
  id: 'sg_hq' | 'id_ops' | 'us_del';
  name: string;
  jurisdiction: 'SG' | 'ID' | 'US';
  custodyNote: string;
  balances: Record<ExposureCcy, number>;
}

export const DEMO_ENTITIES: ReadonlyArray<EntityLedger> = [
  {
    id: 'sg_hq',
    name: 'HQ Singapore (Pte. Ltd.)',
    jurisdiction: 'SG',
    custodyNote: 'MAS PSA s.23 Safeguarded Trust',
    balances: { USD: 1_850_000, SGD: 920_000, EUR: 340_000, IDR: 0 },
  },
  {
    id: 'id_ops',
    name: 'PT Indonesia Ops',
    jurisdiction: 'ID',
    custodyNote: 'BI PJP Partner Clearing Rails',
    balances: { USD: 420_000, SGD: 150_000, EUR: 0, IDR: 14_712_000_000 },
  },
  {
    id: 'us_del',
    name: 'US Delaware Inc.',
    jurisdiction: 'US',
    custodyNote: 'Member FDIC Sweep (up to $5M)',
    balances: { USD: 1_240_000, SGD: 0, EUR: 210_000, IDR: 0 },
  },
];

export const SPOT_VS_USD: Record<ExposureCcy, number> = {
  USD: 1.0,
  SGD: 1.285,
  EUR: 0.90909091,
  IDR: 18_390.0,
};

export interface ExposureStressOutput {
  unshockedTotalBase: number;
  shockedTotalBase: number;
  unrealizedFxPnlBase: number;
  pnlPercent: number;
  byCurrencyBase: Record<ExposureCcy, { unshocked: number; shocked: number; pnl: number }>;
}

export function computeMultiEntityStress(
  activeEntityIds: ReadonlyArray<EntityLedger['id']>,
  baseCurrency: ExposureCcy,
  shockedPairCcy: Exclude<ExposureCcy, 'USD'>,
  shockPercent: number
): ExposureStressOutput {
  const clampedShock = Math.max(-10, Math.min(10, shockPercent));
  const shockedRates: Record<ExposureCcy, number> = {
    ...SPOT_VS_USD,
    [shockedPairCcy]: SPOT_VS_USD[shockedPairCcy] * (1 + clampedShock / 100),
  };

  const activeSet = new Set(activeEntityIds);
  const byCurrencyBase: ExposureStressOutput['byCurrencyBase'] = {
    USD: { unshocked: 0, shocked: 0, pnl: 0 },
    SGD: { unshocked: 0, shocked: 0, pnl: 0 },
    EUR: { unshocked: 0, shocked: 0, pnl: 0 },
    IDR: { unshocked: 0, shocked: 0, pnl: 0 },
  };

  let unshockedTotalBase = 0;
  let shockedTotalBase = 0;

  for (const ent of DEMO_ENTITIES) {
    if (!activeSet.has(ent.id)) continue;
    (Object.keys(ent.balances) as ExposureCcy[]).forEach((ccy) => {
      const amt = ent.balances[ccy];
      if (amt === 0) return;
      const valUn = (amt / SPOT_VS_USD[ccy]) * SPOT_VS_USD[baseCurrency];
      const valSh = (amt / shockedRates[ccy]) * shockedRates[baseCurrency];
      byCurrencyBase[ccy].unshocked += valUn;
      byCurrencyBase[ccy].shocked += valSh;
      byCurrencyBase[ccy].pnl += valSh - valUn;
      unshockedTotalBase += valUn;
      shockedTotalBase += valSh;
    });
  }

  const unrealizedFxPnlBase = shockedTotalBase - unshockedTotalBase;
  const pnlPercent = unshockedTotalBase > 0 ? (unrealizedFxPnlBase / unshockedTotalBase) * 100 : 0;

  return { unshockedTotalBase, shockedTotalBase, unrealizedFxPnlBase, pnlPercent, byCurrencyBase };
}

export function formatExposureAmount(amount: number, currency: ExposureCcy): string {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const sign = isNeg ? '-' : '';
  if (currency === 'IDR') {
    return `${sign}Rp ${Math.round(abs).toLocaleString('en-US')}`;
  }
  const symbol = currency === 'USD' ? '$' : currency === 'SGD' ? 'S$' : '€';
  return `${sign}${symbol}${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
