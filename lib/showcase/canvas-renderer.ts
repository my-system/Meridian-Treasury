// lib/showcase/canvas-renderer.ts — Native 1080p Broadcast HTML5 Canvas 2D Renderer for All 7 Showcase Scenes

import { Locale } from '@/lib/i18n/dictionaries';
import {
  AspectPreset,
  ShowcaseSceneId,
  easeInOutQuart,
  easeOutCubic,
} from './storyboard';
import {
  calculateFxSavings,
  formatMinorCurrency,
  majorToMinor,
} from '@/lib/finance/fx-engine';
import { simulateTreasuryRunway } from '@/lib/finance/treasury-engine';
import {
  computeMultiEntityStress,
  formatExposureAmount,
} from '@/lib/finance/fx-exposure-engine';

export interface CanvasRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  locale: Locale;
  sceneId: ShowcaseSceneId;
  progress: number; // 0..1
  aspect: AspectPreset;
  showCaptions: boolean;
  captionText: string;
  assets: ShowcaseCanvasAssets;
}

export interface ShowcaseCanvasAssets {
  skyline: HTMLImageElement | null;
  fidoKey: HTMLImageElement | null;
  atrium: HTMLImageElement | null;
  execKenji: HTMLImageElement | null;
  execHendra: HTMLImageElement | null;
  execMarcus: HTMLImageElement | null;
}

const ASSET_URLS: Record<keyof ShowcaseCanvasAssets, string> = {
  skyline: '/assets/aistudio/Singapore_waterfront_skyscrapers__2ca07bd6_e9efd849.jpg',
  fidoKey: '/assets/aistudio/USB-C_hardware_security_key_on_c9681d0d_841d9e5d.jpg',
  atrium: '/assets/aistudio/Modern_architectural_atrium_dayl__d95f65bd_34da43fc.jpg',
  execKenji: '/assets/aistudio/Executive_posing_for_corporate_p__0100ab26_64217cb3.jpg',
  execHendra: '/assets/aistudio/Finance_director_posing_for_port__10eb151d_834e12cb.jpg',
  execMarcus: '/assets/aistudio/Man_posing_for_portrait_photograph_50406509_0f355b96.jpg',
};

const FONT_DISPLAY = 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif';
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const FX_BENCHMARK = calculateFxSavings(
  'USD',
  'IDR',
  majorToMinor(50_000, 'USD'),
  'LOCAL_RAIL',
  'MONTHLY'
);

const TREASURY_SIM = simulateTreasuryRunway({
  initialCashUsd: 5_000_000,
  monthlyBurnUsd: 175_000,
  weights: { USD: 70, SGD: 20, EUR: 10 },
  horizonMonths: 24,
});

function loadImageWithTimeout(src: string, timeoutMs = 4500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    let settled = false;
    const finish = (val: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(val);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

let cachedAssetsPromise: Promise<ShowcaseCanvasAssets> | null = null;

export function preloadShowcaseCanvasAssets(): Promise<ShowcaseCanvasAssets> {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all(
      (Object.keys(ASSET_URLS) as Array<keyof ShowcaseCanvasAssets>).map(async (key) => {
        const img = await loadImageWithTimeout(ASSET_URLS[key]);
        return [key, img] as const;
      })
    ).then((entries) => {
      const result: ShowcaseCanvasAssets = {
        skyline: null,
        fidoKey: null,
        atrium: null,
        execKenji: null,
        execHendra: null,
        execMarcus: null,
      };
      for (const [k, v] of entries) {
        result[k] = v;
      }
      return result;
    });
  }
  return cachedAssetsPromise;
}

/* -------------------------------------------------------------------------- */
/* LOW-LEVEL DRAWING PRIMITIVES                                               */
/* -------------------------------------------------------------------------- */

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.5
) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1,
  alpha = 1
) {
  if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * scale;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * scale;
    drawH = drawW / imgRatio;
  }
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = 'left'
): number {
  ctx.textAlign = align;
  const lines = wrapTextLines(ctx, text, maxWidth);
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return y + lines.length * lineHeight;
}

const backdropCache = new Map<string, HTMLCanvasElement>();

function getCachedBackdrop(
  w: number,
  h: number,
  accent: 'emerald' | 'cobalt' | 'dual'
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${w}x${h}:${accent}`;
  const existing = backdropCache.get(key);
  if (existing) return existing;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d', { alpha: false });
  if (!octx) return null;

  // Base obsidian canvas
  octx.fillStyle = '#07090D';
  octx.fillRect(0, 0, w, h);

  // Volumetric studio spotlights
  const g1 = octx.createRadialGradient(
    accent === 'cobalt' ? w * 0.2 : w * 0.8,
    h * 0.12,
    0,
    accent === 'cobalt' ? w * 0.2 : w * 0.8,
    h * 0.12,
    Math.max(w, h) * 0.65
  );
  g1.addColorStop(0, accent === 'cobalt' ? 'rgba(59,130,246,0.20)' : 'rgba(16,185,129,0.18)');
  g1.addColorStop(1, 'rgba(7,9,13,0)');
  octx.fillStyle = g1;
  octx.fillRect(0, 0, w, h);

  const g2 = octx.createRadialGradient(
    accent === 'cobalt' ? w * 0.85 : w * 0.15,
    h * 0.9,
    0,
    accent === 'cobalt' ? w * 0.85 : w * 0.15,
    h * 0.9,
    Math.max(w, h) * 0.55
  );
  g2.addColorStop(0, accent === 'cobalt' ? 'rgba(16,185,129,0.13)' : 'rgba(29,78,216,0.16)');
  g2.addColorStop(1, 'rgba(7,9,13,0)');
  octx.fillStyle = g2;
  octx.fillRect(0, 0, w, h);

  // Architectural dot matrix (pre-baked once per resolution/accent)
  octx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  const step = 44;
  for (let gx = step / 2; gx < w; gx += step) {
    for (let gy = step / 2; gy < h; gy += step) {
      octx.fillRect(gx, gy, 2, 2);
    }
  }

  // Corner broadcast framing reticles
  octx.strokeStyle = 'rgba(255,255,255,0.22)';
  octx.lineWidth = 2;
  const m = 28;
  const len = 24;
  octx.beginPath();
  octx.moveTo(m, m + len);
  octx.lineTo(m, m);
  octx.lineTo(m + len, m);
  octx.moveTo(w - m - len, m);
  octx.lineTo(w - m, m);
  octx.lineTo(w - m, m + len);
  octx.moveTo(m, h - m - len);
  octx.lineTo(m, h - m);
  octx.lineTo(m + len, h - m);
  octx.moveTo(w - m - len, h - m);
  octx.lineTo(w - m, h - m);
  octx.lineTo(w - m, h - m - len);
  octx.stroke();

  backdropCache.set(key, off);
  return off;
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: 'emerald' | 'cobalt' | 'dual',
  progress: number,
  accentHex: string
) {
  const cached = getCachedBackdrop(w, h, accent);
  if (cached) {
    ctx.drawImage(cached, 0, 0);
  } else {
    ctx.fillStyle = '#07090D';
    ctx.fillRect(0, 0, w, h);
  }

  // Top progress hairline
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 0, w, 5);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, w * Math.max(0, Math.min(1, progress)), 5);
}

function drawSceneHeader(
  ctx: CanvasRenderingContext2D,
  padX: number,
  topY: number,
  w: number,
  kicker: string,
  title: string,
  rightTag: string,
  accentHex: string,
  isVertical: boolean
): number {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `600 ${isVertical ? 22 : 20}px ${FONT_MONO}`;
  ctx.fillStyle = accentHex;
  ctx.fillText(kicker, padX, topY);

  ctx.font = `700 ${isVertical ? 40 : 48}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#F8FAFC';
  const nextY = drawWrappedText(
    ctx,
    title,
    padX,
    topY + (isVertical ? 50 : 58),
    isVertical ? w - padX * 2 : w - padX * 2 - 340,
    isVertical ? 48 : 56
  );

  if (!isVertical && rightTag) {
    ctx.textAlign = 'right';
    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(rightTag, w - padX, topY + 46);
  }

  const ruleY = nextY + 12;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, ruleY);
  ctx.lineTo(w - padX, ruleY);
  ctx.stroke();

  return ruleY;
}

function drawFooterStrip(
  ctx: CanvasRenderingContext2D,
  padX: number,
  y: number,
  w: number,
  leftText: string,
  rightText: string,
  rightColor = '#34D399'
) {
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y - 34);
  ctx.lineTo(w - padX, y - 34);
  ctx.stroke();

  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(leftText, padX, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = rightColor;
  ctx.fillText(rightText, w - padX, y);
}

function drawLowerThirdCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  isVertical: boolean
) {
  if (!text) return;
  ctx.save();
  ctx.font = `500 ${isVertical ? 24 : 23}px ${FONT_DISPLAY}`;
  const maxW = isVertical ? w - 96 : w * 0.80;
  const lines = wrapTextLines(ctx, text, maxW - 52);
  const lineH = isVertical ? 33 : 31;
  const boxH = lines.length * lineH + 22;
  const widest = Math.min(
    maxW,
    Math.max(...lines.map((l) => ctx.measureText(l).width)) + 52
  );
  const boxX = (w - widest) / 2;
  const boxY = h - boxH - (isVertical ? 38 : 26);

  drawPanel(ctx, boxX, boxY, widest, boxH, 10, 'rgba(7,9,13,0.90)', 'rgba(255,255,255,0.16)', 1.5);

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    const ly = boxY + 11 + lineH * idx + lineH / 2;
    ctx.fillText(line, w / 2, ly);
  });
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* SCENE 01 — OPENING TITLE SEQUENCE                                          */
/* -------------------------------------------------------------------------- */
function renderScene01(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, assets, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 64 : 112;

  ctx.fillStyle = '#07090D';
  ctx.fillRect(0, 0, w, h);

  // Ken Burns Skyline
  const camScale = 1.03 + progress * 0.08;
  drawImageCover(ctx, assets.skyline, 0, 0, w, h, camScale, 0.34);

  const scrim = ctx.createLinearGradient(0, h, w, 0);
  scrim.addColorStop(0, 'rgba(7,9,13,0.96)');
  scrim.addColorStop(0.55, 'rgba(7,9,13,0.80)');
  scrim.addColorStop(1, 'rgba(7,9,13,0.42)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  // Blueprint grid lines
  ctx.save();
  const hLineGrad = ctx.createLinearGradient(0, 0, w, 0);
  hLineGrad.addColorStop(0, 'rgba(29,78,216,0.2)');
  hLineGrad.addColorStop(0.5, 'rgba(52,211,153,0.75)');
  hLineGrad.addColorStop(1, 'rgba(29,78,216,0.2)');
  ctx.strokeStyle = hLineGrad;
  ctx.lineWidth = 1.5;

  const sweepX = Math.min(w, progress * w * 1.75);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.16);
  ctx.lineTo(sweepX, h * 0.16);
  ctx.moveTo(w, h * 0.82);
  ctx.lineTo(Math.max(0, w - sweepX), h * 0.82);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(30,41,59,0.55)';
  ctx.beginPath();
  ctx.moveTo(w * 0.33, 0);
  ctx.lineTo(w * 0.33, Math.min(h, progress * h * 1.9));
  ctx.moveTo(w * 0.67, h);
  ctx.lineTo(w * 0.67, Math.max(0, h - progress * h * 1.9));
  ctx.stroke();
  ctx.restore();

  // Top progress & corner framing
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 0, w, 5);
  ctx.fillStyle = '#34D399';
  ctx.fillRect(0, 0, w * progress, 5);

  // Brand top bar
  const topY = isVertical ? 96 : 86;
  ctx.fillStyle = '#34D399';
  ctx.fillRect(padX, topY - 17, 16, 16);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${isVertical ? 30 : 32}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('Meridian Treasury', padX + 28, topY);

  ctx.textAlign = 'right';
  ctx.font = `600 ${isVertical ? 18 : 20}px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('SG · ID · US · INTERBANK LEDGER', w - padX, topY);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, topY + 28);
  ctx.lineTo(w - padX, topY + 28);
  ctx.stroke();

  // Center kinetic typography
  const reveal1 = easeOutCubic(Math.min(1, progress / 0.25));
  const reveal2 = easeOutCubic(Math.min(1, Math.max(0, (progress - 0.08) / 0.28)));
  const centerY = isVertical ? h * 0.37 : h * 0.41;

  ctx.save();
  ctx.globalAlpha = reveal1;
  ctx.textAlign = 'left';
  ctx.font = `600 ${isVertical ? 22 : 22}px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText(
    isId ? '01 // INFRASTRUKTUR TREASURI KORPORAT' : '01 // INSTITUTIONAL TREASURY INFRASTRUCTURE',
    padX,
    centerY - 76 + (1 - reveal1) * 28
  );

  // Sheen gradient on primary headline
  const sheenX = -w * 0.2 + progress * w * 1.4;
  const titleGrad = ctx.createLinearGradient(sheenX - 240, 0, sheenX + 240, 0);
  titleGrad.addColorStop(0, '#F8FAFC');
  titleGrad.addColorStop(0.5, '#FFFFFF');
  titleGrad.addColorStop(1, '#CBD5E1');

  ctx.font = `800 ${isVertical ? 76 : 94}px ${FONT_DISPLAY}`;
  ctx.fillStyle = titleGrad;
  const line1EndY = drawWrappedText(
    ctx,
    isId ? 'Treasuri Multi-Mata Uang.' : 'Multi-Currency Treasury.',
    padX,
    centerY + (1 - reveal1) * 44,
    w - padX * 2,
    isVertical ? 84 : 102
  );
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = reveal2;
  ctx.font = `800 ${isVertical ? 72 : 90}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#34D399';
  const line2EndY = drawWrappedText(
    ctx,
    isId ? 'Tanpa Spread Tersembunyi.' : 'Zero Hidden Spreads.',
    padX,
    line1EndY + 10 + (1 - reveal2) * 40,
    w - padX * 2,
    isVertical ? 82 : 98
  );

  // Sweeping emerald-cobalt bar
  const barY = line2EndY + 24;
  const barMaxW = isVertical ? 460 : 520;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, barY, barMaxW, 4);
  const barGrad = ctx.createLinearGradient(padX, 0, padX + barMaxW, 0);
  barGrad.addColorStop(0, '#34D399');
  barGrad.addColorStop(0.7, '#60A5FA');
  barGrad.addColorStop(1, 'rgba(96,165,250,0)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(padX, barY, barMaxW * easeOutCubic(Math.min(1, progress / 0.55)), 4);

  ctx.font = `400 ${isVertical ? 28 : 30}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#CBD5E1';
  drawWrappedText(
    ctx,
    isId
      ? '7 rekening mata uang lokal · konversi kurs antarbank mulai 25 bps · kartu titanium · imbal hasil pasar uang institusional.'
      : '7 local currency accounts · interbank FX from 25 bps · programmable titanium cards · sovereign money market yield.',
    padX,
    barY + 54,
    isVertical ? w - padX * 2 : 1120,
    42
  );
  ctx.restore();

  // Bottom Spot FX Telemetry Strip
  const pairs = [
    { pair: 'USD/IDR', rate: '18,390' },
    { pair: 'EUR/USD', rate: '1.1000' },
    { pair: 'SGD/IDR', rate: '14,310' },
    { pair: 'GBP/USD', rate: '1.3120' },
    { pair: 'USD/JPY', rate: '155.20' },
    { pair: 'AUD/USD', rate: '0.6640' },
  ];
  const visiblePairs = isVertical ? pairs.slice(0, 4) : pairs;
  const unlocked = Math.min(visiblePairs.length, Math.max(1, Math.floor(progress * 9)));
  const cols = isVertical ? 2 : 6;
  const rows = Math.ceil(visiblePairs.length / cols);
  const stripBottom = showCaptions ? h - (isVertical ? 190 : 145) : h - 56;
  const cardH = 54;
  const gap = 16;
  const totalW = w - padX * 2;
  const cardW = (totalW - gap * (cols - 1)) / cols;
  const stripTop = stripBottom - rows * cardH - (rows - 1) * gap;

  visiblePairs.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (cardW + gap);
    const y = stripTop + row * (cardH + gap);
    const active = idx < unlocked;
    drawPanel(
      ctx,
      x,
      y,
      cardW,
      cardH,
      8,
      active ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.03)',
      active ? 'rgba(52,211,153,0.38)' : 'rgba(255,255,255,0.08)',
      1.5
    );
    ctx.font = `700 19px ${FONT_MONO}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#F8FAFC' : '#64748B';
    ctx.fillText(item.pair, x + 16, y + cardH / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = active ? '#34D399' : '#64748B';
    ctx.fillText(item.rate, x + cardW - 16, y + cardH / 2);
  });
}

/* -------------------------------------------------------------------------- */
/* SCENE 02 — INTERBANK FX CORRIDOR & SAVINGS COMPARISON                      */
/* -------------------------------------------------------------------------- */
function renderScene02(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  drawBackdrop(ctx, w, h, 'cobalt', progress, '#3B82F6');

  const headerBottom = drawSceneHeader(
    ctx,
    padX,
    isVertical ? 84 : 84,
    w,
    isId ? '02 // MESIN KURS ANTARBANK · BIGINT 10¹²' : '02 // INTERBANK FX ENGINE · BIGINT 10¹²',
    isId ? 'Audit Setiap Basis Poin Sebelum Transfer.' : 'Audit Every Basis Point Before You Wire.',
    '1 USD = 18,390.00 IDR · $50K/mo',
    '#60A5FA',
    isVertical
  );

  const countT = easeOutCubic(Math.min(1, progress / 0.65));
  const animatedSavingsUsd = (Number(FX_BENCHMARK.annualSavingsSendMinor) / 100) * countT;
  const animatedMeridianIdr = Math.round(Number(FX_BENCHMARK.recipientPlatformMinor) * countT);
  const animatedBankIdr = Math.round(Number(FX_BENCHMARK.recipientBankMinor) * countT);

  const innerW = w - padX * 2;
  // Corridor Panel
  const bridgeY = headerBottom + 28;
  const bridgeH = isVertical ? 175 : 158;
  drawPanel(ctx, padX, bridgeY, innerW, bridgeH, 16, 'rgba(13,19,31,0.88)', 'rgba(255,255,255,0.12)');

  const boxW = innerW * 0.31;
  const boxH = bridgeH - 44;
  const boxY = bridgeY + 22;

  // Origin USD Box
  drawPanel(ctx, padX + 24, boxY, boxW, boxH, 10, 'rgba(29,78,216,0.18)', 'rgba(96,165,250,0.40)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillStyle = '#93C5FD';
  ctx.fillText('USD VAULT · ORIGIN', padX + 44, boxY + 40);
  ctx.font = `700 ${isVertical ? 30 : 38}px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('$50,000.00', padX + 44, boxY + 90);

  // Destination IDR Box
  const destX = padX + innerW - 24 - boxW;
  drawPanel(ctx, destX, boxY, boxW, boxH, 10, 'rgba(6,78,59,0.32)', 'rgba(52,211,153,0.45)');
  ctx.textAlign = 'right';
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText('IDR VAULT · RECEIVED', destX + boxW - 20, boxY + 40);
  ctx.font = `700 ${isVertical ? 24 : 32}px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText(`Rp ${animatedMeridianIdr.toLocaleString('en-US')}`, destX + boxW - 20, boxY + 90);

  // Animated photon rail between vaults
  const railStartX = padX + 24 + boxW + 24;
  const railEndX = destX - 24;
  const railMidY = bridgeY + bridgeH * 0.46;

  ctx.save();
  const railGrad = ctx.createLinearGradient(railStartX, 0, railEndX, 0);
  railGrad.addColorStop(0, '#3B82F6');
  railGrad.addColorStop(1, '#34D399');
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(railStartX, railMidY);
  ctx.bezierCurveTo(
    railStartX + (railEndX - railStartX) * 0.3,
    railMidY - 26,
    railStartX + (railEndX - railStartX) * 0.7,
    railMidY + 26,
    railEndX,
    railMidY
  );
  ctx.stroke();

  ctx.strokeStyle = railGrad;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([12, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  const pulses = [
    (progress * 1.9) % 1,
    (progress * 1.9 + 0.33) % 1,
    (progress * 1.9 + 0.66) % 1,
  ];
  pulses.forEach((pt) => {
    const px = railStartX + pt * (railEndX - railStartX);
    const py = railMidY - Math.sin(pt * Math.PI * 2) * 14;
    ctx.beginPath();
    ctx.arc(px, py, 13, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(52,211,153,0.28)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
  });
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.font = `700 18px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText('45 bps · T+0 BI-FAST', (railStartX + railEndX) / 2, bridgeY + bridgeH - 22);

  // Main Comparison Grid
  const gridY = bridgeY + bridgeH + 26;
  const footerReserved = showCaptions ? (isVertical ? 265 : 210) : 96;
  const availH = h - footerReserved - gridY;

  if (isVertical) {
    // Stacked vertical layout
    const leftH = Math.min(340, availH * 0.4);
    const grad = ctx.createLinearGradient(padX, gridY, padX + innerW, gridY + leftH);
    grad.addColorStop(0, 'rgba(6,78,59,0.52)');
    grad.addColorStop(1, 'rgba(11,16,24,0.95)');
    drawPanel(ctx, padX, gridY, innerW, leftH, 16, grad, 'rgba(52,211,153,0.40)');

    ctx.textAlign = 'left';
    ctx.font = `700 20px ${FONT_MONO}`;
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText(isId ? 'PENGHEMATAN TAHUNAN VS. BANK' : 'ANNUALIZED SAVINGS VS. BANK', padX + 32, gridY + 52);

    ctx.font = `800 76px ${FONT_MONO}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(
      `$${animatedSavingsUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      padX + 32,
      gridY + 148
    );

    ctx.font = `600 24px ${FONT_MONO}`;
    ctx.fillStyle = '#34D399';
    ctx.fillText(`▲ -86.4% ${isId ? 'biaya FX' : 'FX drag'} · $1,433.88 / transfer`, padX + 32, gridY + 204);

    ctx.font = `500 20px ${FONT_MONO}`;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(
      `${isId ? 'Jalur Lokal $0' : 'Local Rail $0'} · 0 bps ${isId ? 'Akhir Pekan' : 'Weekend Markup'}`,
      padX + 32,
      gridY + leftH - 36
    );

    // Two payout bars underneath
    const barGap = 24;
    const barCardH = (availH - leftH - barGap * 2) / 2;
    drawFxComparisonBar(
      ctx,
      padX,
      gridY + leftH + barGap,
      innerW,
      barCardH,
      'Meridian Treasury (BI-FAST)',
      '45 bps · $0 wire',
      `Rp ${animatedMeridianIdr.toLocaleString('en-US')}`,
      countT,
      true
    );
    drawFxComparisonBar(
      ctx,
      padX,
      gridY + leftH + barGap * 2 + barCardH,
      innerW,
      barCardH,
      isId ? 'Bank Komersial (SWIFT TT)' : 'Commercial Bank (SWIFT Wire)',
      '▼ 320 bps · $35 + $25 lifting',
      `Rp ${animatedBankIdr.toLocaleString('en-US')}`,
      countT * 0.965,
      false
    );
  } else {
    // Widescreen 5/7 split
    const leftW = innerW * 0.42;
    const rightW = innerW - leftW - 30;
    const rightX = padX + leftW + 30;

    const grad = ctx.createLinearGradient(padX, gridY, padX + leftW, gridY + availH);
    grad.addColorStop(0, 'rgba(6,78,59,0.52)');
    grad.addColorStop(0.6, 'rgba(13,22,34,0.92)');
    grad.addColorStop(1, 'rgba(11,16,24,0.96)');
    drawPanel(ctx, padX, gridY, leftW, availH, 18, grad, 'rgba(52,211,153,0.40)');

    ctx.textAlign = 'left';
    ctx.font = `700 19px ${FONT_MONO}`;
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText(isId ? 'PENGHEMATAN TAHUNAN VS. BANK' : 'ANNUALIZED SAVINGS VS. BANK', padX + 36, gridY + 58);

    ctx.font = `800 72px ${FONT_MONO}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(
      `$${animatedSavingsUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      padX + 36,
      gridY + 154
    );

    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillStyle = '#34D399';
    ctx.fillText(`▲ -86.4% ${isId ? 'biaya FX' : 'FX drag'} · $1,433.88 / transfer`, padX + 36, gridY + 210);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(padX + 36, gridY + availH - 76);
    ctx.lineTo(padX + leftW - 36, gridY + availH - 76);
    ctx.stroke();

    ctx.font = `500 19px ${FONT_MONO}`;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(
      `${isId ? 'Jalur Lokal $0' : 'Local Rail $0'}  ·  0 bps ${isId ? 'Akhir Pekan' : 'Weekend Markup'}`,
      padX + 36,
      gridY + availH - 36
    );

    const cardH = (availH - 24) / 2;
    drawFxComparisonBar(
      ctx,
      rightX,
      gridY,
      rightW,
      cardH,
      'Meridian Treasury (BI-FAST)',
      '45 bps · $0 wire',
      `Rp ${animatedMeridianIdr.toLocaleString('en-US')}`,
      countT,
      true
    );
    drawFxComparisonBar(
      ctx,
      rightX,
      gridY + cardH + 24,
      rightW,
      cardH,
      isId ? 'Bank Komersial (SWIFT TT)' : 'Commercial Bank (SWIFT Wire)',
      '▼ 320 bps · $35 + $25 lifting',
      `Rp ${animatedBankIdr.toLocaleString('en-US')}`,
      countT * 0.965,
      false
    );
  }

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    isId
      ? 'Penerima memperoleh +Rp 26,369,053 lebih tinggi per bulan'
      : 'Beneficiary receives +Rp 26,369,053 more every month',
    formatMinorCurrency(FX_BENCHMARK.recipientPlatformMinor, 'IDR')
  );
}

function drawFxComparisonBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  meta: string,
  amount: string,
  fillRatio: number,
  isWinner: boolean
) {
  drawPanel(
    ctx,
    x,
    y,
    w,
    h,
    16,
    isWinner ? 'rgba(13,20,32,0.92)' : 'rgba(13,19,30,0.75)',
    isWinner ? 'rgba(52,211,153,0.35)' : 'rgba(255,255,255,0.10)'
  );
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `700 24px ${FONT_DISPLAY}`;
  ctx.fillStyle = isWinner ? '#F8FAFC' : '#94A3B8';
  ctx.fillText(title, x + 32, y + 48);

  ctx.textAlign = 'right';
  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillStyle = isWinner ? '#34D399' : '#FB923C';
  ctx.fillText(meta, x + w - 32, y + 48);

  ctx.textAlign = 'left';
  ctx.font = `700 42px ${FONT_MONO}`;
  ctx.fillStyle = isWinner ? '#F8FAFC' : '#94A3B8';
  ctx.fillText(amount, x + 32, y + 106);

  const trackY = y + h - 38;
  const trackW = w - 64;
  drawPanel(ctx, x + 32, trackY, trackW, 14, 4, 'rgba(255,255,255,0.08)');
  const clamped = Math.max(0.01, Math.min(1, fillRatio));
  if (isWinner) {
    const g = ctx.createLinearGradient(x + 32, 0, x + 32 + trackW, 0);
    g.addColorStop(0, '#047857');
    g.addColorStop(1, '#34D399');
    drawPanel(ctx, x + 32, trackY, trackW * clamped, 14, 4, g);
  } else {
    drawPanel(ctx, x + 32, trackY, trackW * clamped, 14, 4, '#64748B');
  }
}

/* -------------------------------------------------------------------------- */
/* SCENE 03 — TREASURY YIELD & LIVE MONOTONE SPLINE                           */
/* -------------------------------------------------------------------------- */
function renderScene03(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  drawBackdrop(ctx, w, h, 'emerald', progress, '#34D399');

  const drawT = easeInOutQuart(Math.min(1, progress / 0.78));
  const animatedYield = Math.round(TREASURY_SIM.incrementalCashUsd * drawT);
  const animatedDays = Math.round(
    (TREASURY_SIM.runwayExtensionDays === 'INFINITE' ? 37 : TREASURY_SIM.runwayExtensionDays) * drawT
  );
  const blendedNetApyPct = TREASURY_SIM.netApy * 100;

  const headerBottom = drawSceneHeader(
    ctx,
    padX,
    isVertical ? 84 : 84,
    w,
    isId ? '03 // SIMULATOR YIELD TREASURI & RUNWAY' : '03 // TREASURY YIELD & CASH RUNWAY',
    isId ? '$5M Kas Menganggur Bekerja Otomatis.' : '$5M Idle Reserves Working Automatically.',
    '',
    '#34D399',
    isVertical
  );

  // Allocation Ring badge in widescreen header
  if (!isVertical) {
    const badgeW = 310;
    const badgeH = 92;
    const bx = w - padX - badgeW;
    const by = 52;
    drawPanel(ctx, bx, by, badgeW, badgeH, 12, '#0E1522', 'rgba(255,255,255,0.12)');
    const cx = bx + 48;
    const cy = by + badgeH / 2;
    const rad = 28;
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    const startA = -Math.PI / 2;
    const a1 = Math.PI * 2 * 0.7 * drawT;
    const a2 = Math.PI * 2 * 0.2 * drawT;
    const a3 = Math.PI * 2 * 0.1 * drawT;
    const arcs = [
      { s: startA, e: startA + a1, c: '#34D399' },
      { s: startA + a1, e: startA + a1 + a2, c: '#60A5FA' },
      { s: startA + a1 + a2, e: startA + a1 + a2 + a3, c: '#A78BFA' },
    ];
    arcs.forEach((arc) => {
      ctx.strokeStyle = arc.c;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, arc.s, arc.e);
      ctx.stroke();
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 17px ${FONT_MONO}`;
    ctx.fillStyle = '#34D399';
    ctx.fillText('70% USD · 3.95%', bx + 92, by + 30);
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('20% SGD · 2.55%', bx + 92, by + 53);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('10% EUR · 2.15%', bx + 92, by + 76);
  }

  // KPI cards
  const innerW = w - padX * 2;
  const kpiY = headerBottom + 26;
  const kpiH = isVertical ? 148 : 134;
  const kpiCols = isVertical ? 2 : 3;
  const kpiGap = 24;
  const kpiW = (innerW - kpiGap * (kpiCols - 1)) / kpiCols;

  const kpis = [
    {
      label: isId ? 'TAMBAHAN KAS (24 BLN)' : 'INCREMENTAL CASH (24M)',
      val: `+$${animatedYield.toLocaleString('en-US')}`,
      bg: 'rgba(6,78,59,0.34)',
      border: 'rgba(52,211,153,0.40)',
      labelColor: '#6EE7B7',
      valColor: '#34D399',
    },
    {
      label: isId ? 'EKSTENSI RUNWAY' : 'RUNWAY EXTENSION',
      val: `+${animatedDays} ${isId ? 'Hari' : 'Days'}`,
      bg: 'rgba(29,78,216,0.18)',
      border: 'rgba(96,165,250,0.38)',
      labelColor: '#93C5FD',
      valColor: '#F8FAFC',
    },
    {
      label: isId ? 'IMBAL HASIL BERSIH' : 'BLENDED NET APY',
      val: `${blendedNetApyPct.toFixed(2)}%`,
      bg: '#0E1522',
      border: 'rgba(255,255,255,0.14)',
      labelColor: '#94A3B8',
      valColor: '#F8FAFC',
    },
  ].slice(0, kpiCols);

  kpis.forEach((k, idx) => {
    const x = padX + idx * (kpiW + kpiGap);
    drawPanel(ctx, x, kpiY, kpiW, kpiH, 14, k.bg, k.border);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 18px ${FONT_MONO}`;
    ctx.fillStyle = k.labelColor;
    ctx.fillText(k.label, x + 28, kpiY + 42);
    ctx.font = `800 ${isVertical ? 46 : 52}px ${FONT_MONO}`;
    ctx.fillStyle = k.valColor;
    ctx.fillText(k.val, x + 28, kpiY + 106);
  });

  // Chart Box
  const chartY = kpiY + kpiH + 24;
  const footerReserved = showCaptions ? (isVertical ? 265 : 210) : 96;
  const chartH = h - footerReserved - chartY;
  drawPanel(ctx, padX, chartY, innerW, chartH, 16, 'rgba(11,17,28,0.92)', 'rgba(255,255,255,0.12)');

  ctx.textAlign = 'left';
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(
    isId ? 'TRAJEKTORI SALDO 24 BULAN (MONOTONE SPLINE)' : '24-MONTH LIQUIDITY TRAJECTORY (MONOTONE SPLINE)',
    padX + 32,
    chartY + 42
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#34D399';
  ctx.fillText('━━ Meridian MMF', padX + innerW - 250, chartY + 42);
  ctx.fillStyle = '#64748B';
  ctx.fillText('┄┄ Checking 0.05%', padX + innerW - 32, chartY + 42);

  // Plot coordinates
  const plotL = padX + 54;
  const plotR = padX + innerW - 44;
  const plotT = chartY + 80;
  const plotB = chartY + chartH - 58;
  const plotW = plotR - plotL;
  const plotH = plotB - plotT;

  const maxVal = Math.max(
    ...TREASURY_SIM.series.map((pt) => Math.max(pt.treasuryBalance, pt.legacyBalance))
  );
  const toX = (m: number) => plotL + (m / 24) * plotW;
  const toY = (v: number) => plotT + plotH - (v / Math.max(1, maxVal)) * plotH;

  const meridianPts = TREASURY_SIM.series.map((pt) => ({
    x: toX(pt.month),
    y: toY(pt.treasuryBalance),
  }));
  const bankPts = TREASURY_SIM.series.map((pt) => ({
    x: toX(pt.month),
    y: toY(pt.legacyBalance),
  }));

  // Horizontal grid lines
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  [0.25, 0.5, 0.75, 1].forEach((f) => {
    const gy = plotT + plotH * (1 - f);
    ctx.beginPath();
    ctx.moveTo(plotL, gy);
    ctx.lineTo(plotR, gy);
    ctx.stroke();
  });

  // Interpolated scanline position
  const exactIdx = drawT * (meridianPts.length - 1);
  const lowIdx = Math.floor(exactIdx);
  const highIdx = Math.min(meridianPts.length - 1, lowIdx + 1);
  const frac = exactIdx - lowIdx;
  const cursorX = meridianPts[lowIdx].x + (meridianPts[highIdx].x - meridianPts[lowIdx].x) * frac;
  const cursorY = meridianPts[lowIdx].y + (meridianPts[highIdx].y - meridianPts[lowIdx].y) * frac;
  const liveMonth = Math.round(drawT * 24);

  // Clipped curve reveal
  ctx.save();
  ctx.beginPath();
  ctx.rect(plotL - 4, plotT - 20, Math.max(4, cursorX - plotL + 8), plotH + 30);
  ctx.clip();

  // Area under Meridian curve
  const areaGrad = ctx.createLinearGradient(0, plotT, 0, plotB);
  areaGrad.addColorStop(0, 'rgba(52,211,153,0.36)');
  areaGrad.addColorStop(1, 'rgba(52,211,153,0.01)');
  ctx.beginPath();
  ctx.moveTo(meridianPts[0].x, meridianPts[0].y);
  for (let i = 1; i < meridianPts.length; i++) {
    ctx.lineTo(meridianPts[i].x, meridianPts[i].y);
  }
  ctx.lineTo(meridianPts[meridianPts.length - 1].x, plotB);
  ctx.lineTo(meridianPts[0].x, plotB);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Legacy checking dashed curve
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(bankPts[0].x, bankPts[0].y);
  for (let i = 1; i < bankPts.length; i++) {
    ctx.lineTo(bankPts[i].x, bankPts[i].y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Meridian curve
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(meridianPts[0].x, meridianPts[0].y);
  for (let i = 1; i < meridianPts.length; i++) {
    ctx.lineTo(meridianPts[i].x, meridianPts[i].y);
  }
  ctx.stroke();
  ctx.restore();

  // Active vertical scanline + glowing tip node
  ctx.save();
  ctx.strokeStyle = 'rgba(52,211,153,0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(cursorX, plotT);
  ctx.lineTo(cursorX, plotB);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(cursorX, cursorY, 18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(52,211,153,0.28)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cursorX, cursorY, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Floating month badge
  const badgeW = 196;
  const badgeH = 40;
  const badgeX = Math.min(plotR - badgeW, Math.max(plotL, cursorX - badgeW / 2));
  const badgeY = Math.max(plotT - 6, cursorY - 56);
  drawPanel(ctx, badgeX, badgeY, badgeW, badgeH, 8, '#064E3B', '#34D399', 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`M${liveMonth} · +$${Math.round(animatedYield / 1000)}K`, badgeX + badgeW / 2, badgeY + badgeH / 2);
  ctx.restore();

  // X-axis ticks
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  [0, 6, 12, 18, 24].forEach((m) => {
    ctx.fillText(`M${m}`, toX(m), plotB + 32);
  });

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    isId
      ? 'Imbal hasil indikatif per 30 Nov 2026 (variabel, bukan deposito bank berjaminan FDIC/SDIC/LPS).'
      : 'Indicative net yield as of Nov 30, 2026 (variable securities, not FDIC/SDIC/LPS-insured deposits).',
    'T+0 Liquidity',
    '#34D399'
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 04 — 3D TITANIUM CARD & 5-RULE AUTHORIZATION ENGINE                  */
/* -------------------------------------------------------------------------- */
function renderScene04(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  drawBackdrop(ctx, w, h, 'cobalt', progress, '#60A5FA');

  const headerBottom = drawSceneHeader(
    ctx,
    padX,
    isVertical ? 84 : 84,
    w,
    isId ? '04 // KARTU KORPORAT TITANIUM · 5 ATURAN OTORISASI' : '04 // TITANIUM CORPORATE CARDS · 5-RULE ENGINE',
    isId ? 'Kendali Kebijakan Sebelum Transaksi Terjadi.' : 'Enforce Spend Policy Before the Swipe Clears.',
    'PCI DSS v4.0.1 · 0 bps Native',
    '#60A5FA',
    isVertical
  );

  const innerW = w - padX * 2;
  const bodyY = headerBottom + 32;
  const footerReserved = showCaptions ? (isVertical ? 265 : 210) : 96;
  const availH = h - footerReserved - bodyY;

  const cardZoneW = isVertical ? innerW : innerW * 0.44;
  const cardW = isVertical ? 680 : Math.min(640, cardZoneW - 24);
  const cardH = cardW / 1.586;
  const cardCenterX = isVertical ? w / 2 : padX + cardZoneW / 2;
  const cardCenterY = isVertical ? bodyY + cardH / 2 + 24 : bodyY + availH * 0.44;

  // Simulated 3D card tilt via horizontal foreshortening + slight vertical shear
  const osc = Math.sin(progress * Math.PI * 2);
  const scaleX = 1 - Math.abs(osc) * 0.08;
  const skewY = osc * 0.045;

  ctx.save();
  ctx.translate(cardCenterX, cardCenterY);
  ctx.transform(scaleX, skewY, 0, 1, 0, 0);

  // Drop shadow
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = -osc * 22;
  ctx.shadowOffsetY = 26;

  const cx = -cardW / 2;
  const cy = -cardH / 2;
  const cardGrad = ctx.createLinearGradient(cx, cy, cx + cardW, cy + cardH);
  cardGrad.addColorStop(0, '#273244');
  cardGrad.addColorStop(0.38, '#111827');
  cardGrad.addColorStop(0.66, '#1F2937');
  cardGrad.addColorStop(1, '#0B0F17');
  drawPanel(ctx, cx, cy, cardW, cardH, 26, cardGrad, 'rgba(255,255,255,0.28)', 2);
  ctx.shadowColor = 'transparent';

  // Clip card internals for brushed grain + specular sheen
  ctx.save();
  roundRect(ctx, cx, cy, cardW, cardH, 26);
  ctx.clip();

  // Horizontal brushed titanium micro-lines
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let ly = cy; ly < cy + cardH; ly += 6) {
    ctx.fillRect(cx, ly, cardW, 1.5);
  }

  // Sweeping specular sheen
  const sheenOffset = cx - cardW * 0.4 + progress * cardW * 1.9;
  const sheenGrad = ctx.createLinearGradient(sheenOffset - 120, cy, sheenOffset + 120, cy + cardH);
  sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
  sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.20)');
  sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(cx, cy, cardW, cardH);
  ctx.restore();

  // Card typography
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 26px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('Meridian Treasury', cx + 42, cy + 62);
  ctx.font = `600 16px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('ANODIZED TITANIUM · LOCKED_USD', cx + 42, cy + 90);

  // EMV Gold Chip
  const chipX = cx + 42;
  const chipY = cy + cardH * 0.42;
  const chipW = 74;
  const chipH = 54;
  const chipGrad = ctx.createLinearGradient(chipX, chipY, chipX + chipW, chipY + chipH);
  chipGrad.addColorStop(0, '#FDE68A');
  chipGrad.addColorStop(0.5, '#D97706');
  chipGrad.addColorStop(1, '#FEF3C7');
  drawPanel(ctx, chipX, chipY, chipW, chipH, 9, chipGrad, '#92400E', 1.8);
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(chipX + 24, chipY);
  ctx.lineTo(chipX + 24, chipY + chipH);
  ctx.moveTo(chipX + 50, chipY);
  ctx.lineTo(chipX + 50, chipY + chipH);
  ctx.moveTo(chipX, chipY + 18);
  ctx.lineTo(chipX + 24, chipY + 18);
  ctx.moveTo(chipX, chipY + 36);
  ctx.lineTo(chipX + 24, chipY + 36);
  ctx.moveTo(chipX + 50, chipY + 18);
  ctx.lineTo(chipX + chipW, chipY + 18);
  ctx.moveTo(chipX + 50, chipY + 36);
  ctx.lineTo(chipX + chipW, chipY + 36);
  ctx.stroke();

  ctx.font = `600 32px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('4892  ••••  ••••  7419', chipX + chipW + 28, chipY + 38);

  ctx.font = `600 14px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('CARDHOLDER', cx + 42, cy + cardH - 58);
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('CLOUD INFRASTRUCTURE OPS', cx + 42, cy + cardH - 30);

  ctx.textAlign = 'right';
  ctx.font = `600 14px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('MONTHLY CAP', cx + cardW - 42, cy + cardH - 58);
  ctx.font = `700 26px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText('$25,000', cx + cardW - 42, cy + cardH - 28);
  ctx.restore();

  // 5-Rule Stepper under card
  const rules = ['R1 Freeze', 'R2 Currency', 'R3 MCC', 'R4 Single', 'R5 Monthly'];
  const activeRuleIdx = Math.min(rules.length - 1, Math.floor(progress * 8));
  const pillY = cardCenterY + cardH / 2 + 44;
  const pillW = isVertical ? 172 : 132;
  const pillGap = 12;
  const totalPillsW = rules.length * pillW + (rules.length - 1) * pillGap;
  const pillStartX = cardCenterX - totalPillsW / 2;

  rules.forEach((rule, idx) => {
    const px = pillStartX + idx * (pillW + pillGap);
    const active = idx <= activeRuleIdx;
    drawPanel(
      ctx,
      px,
      pillY,
      pillW,
      38,
      7,
      active ? 'rgba(29,78,216,0.32)' : 'rgba(255,255,255,0.04)',
      active ? 'rgba(96,165,250,0.55)' : 'rgba(255,255,255,0.10)',
      1.5
    );
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 16px ${FONT_MONO}`;
    ctx.fillStyle = active ? '#F8FAFC' : '#64748B';
    ctx.fillText(rule, px + pillW / 2, pillY + 19);
  });

  // Right / Bottom Authorization Feed
  const swipes = [
    {
      threshold: 0.16,
      merchant: 'AWS Cloud Services',
      amount: 'USD 4,200',
      approved: true,
      code: 'APPROVED · 0 bps Native USD · 34ms',
      detail: 'USD_WALLET · MCC 7372',
    },
    {
      threshold: 0.44,
      merchant: 'AWS EU-Central',
      amount: 'EUR 3,100',
      approved: false,
      code: 'DECLINED · R2_CURRENCY_LOCK · 18ms',
      detail: isId ? 'Diblokir kebijakan LOCKED_USD' : 'Blocked by LOCKED_USD currency lock',
    },
    {
      threshold: 0.70,
      merchant: 'Maison Luxury Watch',
      amount: 'USD 1,800',
      approved: false,
      code: 'DECLINED · R3_MCC_WHITELIST · 19ms',
      detail: isId ? 'MCC 5944 di luar daftar Cloud/SaaS' : 'MCC 5944 outside CLOUD_SAAS_ONLY',
    },
  ];

  const feedX = isVertical ? padX : padX + cardZoneW + 42;
  const feedW = isVertical ? innerW : innerW - cardZoneW - 42;
  const feedTopY = isVertical ? pillY + 72 : bodyY + 18;
  const feedCardH = isVertical ? 170 : Math.min(168, (availH - 72) / 3);
  const feedGap = 24;

  swipes.forEach((s, idx) => {
    const visible = progress >= s.threshold;
    const localT = visible ? easeOutCubic(Math.min(1, (progress - s.threshold) / 0.12)) : 0;
    const slideOffset = visible ? (1 - localT) * 28 : 16;
    const fy = feedTopY + idx * (feedCardH + feedGap);

    ctx.save();
    ctx.globalAlpha = visible ? 0.25 + 0.75 * localT : 0.22;
    drawPanel(
      ctx,
      feedX + slideOffset,
      fy,
      feedW,
      feedCardH,
      14,
      visible
        ? s.approved
          ? 'rgba(6,78,59,0.30)'
          : 'rgba(124,45,18,0.30)'
        : '#0D131E',
      visible
        ? s.approved
          ? 'rgba(52,211,153,0.48)'
          : 'rgba(251,146,60,0.45)'
        : 'rgba(255,255,255,0.10)',
      1.8
    );

    const statusColor = s.approved ? '#34D399' : '#FB923C';
    ctx.beginPath();
    ctx.arc(feedX + slideOffset + 34, fy + 44, 10, 0, Math.PI * 2);
    ctx.fillStyle = statusColor;
    ctx.fill();

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = `700 25px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(s.merchant, feedX + slideOffset + 58, fy + 52);

    ctx.textAlign = 'right';
    ctx.font = `700 24px ${FONT_MONO}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(s.amount, feedX + slideOffset + feedW - 28, fy + 52);

    ctx.textAlign = 'left';
    ctx.font = `700 19px ${FONT_MONO}`;
    ctx.fillStyle = statusColor;
    ctx.fillText(s.code, feedX + slideOffset + 30, fy + 94);

    ctx.font = `400 20px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(s.detail, feedX + slideOffset + 30, fy + 130);
    ctx.restore();
  });

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    isId ? '10 kartu virtual (Growth) · Tanpa batas (Scale)' : '10 virtual cards (Growth) · Unlimited (Scale)',
    'Auto-FX Fallback: 35 bps'
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 05 — MULTI-ENTITY TOPOLOGY & FX SHOCK CONSOLE                        */
/* -------------------------------------------------------------------------- */
function renderScene05(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  drawBackdrop(ctx, w, h, 'dual', progress, '#34D399');

  const inShockPhase = progress >= 0.30;
  const shockT = inShockPhase ? easeOutCubic(Math.min(1, (progress - 0.30) / 0.54)) : 0;
  const shockPct = Math.round(shockT * 10);
  const reportingBase = inShockPhase ? 'IDR' : 'USD';
  const stress = computeMultiEntityStress(['sg_hq', 'id_ops', 'us_del'], reportingBase, 'IDR', shockPct);

  const headerBottom = drawSceneHeader(
    ctx,
    padX,
    isVertical ? 84 : 84,
    w,
    isId ? '05 // KONSOLIDASI MULTI-ENTITAS & STRES KURS' : '05 // MULTI-ENTITY LIQUIDITY & FX SHOCK',
    isId ? 'SG, Indonesia & AS — Satu Konsolidasi Real-Time.' : 'SG, Indonesia & US — Consolidated in Real Time.',
    `REPORTING: ${reportingBase}`,
    '#34D399',
    isVertical
  );

  const innerW = w - padX * 2;
  // Network Corridor Box
  const netY = headerBottom + 24;
  const netH = 128;
  drawPanel(ctx, padX, netY, innerW, netH, 14, 'rgba(13,19,31,0.88)', 'rgba(255,255,255,0.12)');

  const hub1X = padX + innerW * 0.14;
  const hub2X = padX + innerW * 0.50;
  const hub3X = padX + innerW * 0.86;
  const hubY = netY + 62;

  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(59,130,246,0.75)';
  ctx.beginPath();
  ctx.moveTo(hub1X, hubY);
  ctx.quadraticCurveTo((hub1X + hub2X) / 2, netY + 8, hub2X, hubY - 8);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(52,211,153,0.85)';
  ctx.beginPath();
  ctx.moveTo(hub2X, hubY - 8);
  ctx.quadraticCurveTo((hub2X + hub3X) / 2, netY + 8, hub3X, hubY);
  ctx.stroke();
  ctx.setLineDash([]);

  const arcPulse1 = (progress * 2.1) % 1;
  const arcPulse2 = (progress * 2.1 + 0.5) % 1;
  const p1x = hub1X + arcPulse1 * (hub2X - hub1X);
  const p1y = hubY - Math.sin(arcPulse1 * Math.PI) * 32;
  const p2x = hub2X + arcPulse2 * (hub3X - hub2X);
  const p2y = hubY - 4 - Math.sin(arcPulse2 * Math.PI) * 30;

  ctx.fillStyle = '#60A5FA';
  ctx.beginPath();
  ctx.arc(p1x, p1y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(p2x, p2y, 7, 0, Math.PI * 2);
  ctx.fill();

  const hubs = [
    { x: hub1X, y: hubY, label: 'US DELAWARE', fill: '#1D4ED8', stroke: '#93C5FD', text: '#CBD5E1' },
    { x: hub2X, y: hubY - 8, label: 'SINGAPORE HQ', fill: '#047857', stroke: '#34D399', text: '#34D399' },
    { x: hub3X, y: hubY, label: 'JAKARTA OPS', fill: '#047857', stroke: '#6EE7B7', text: '#CBD5E1' },
  ];
  hubs.forEach((hb) => {
    ctx.beginPath();
    ctx.arc(hb.x, hb.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = hb.fill;
    ctx.fill();
    ctx.strokeStyle = hb.stroke;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 18px ${FONT_MONO}`;
    ctx.fillStyle = hb.text;
    ctx.fillText(hb.label, hb.x, netY + netH - 18);
  });
  ctx.restore();

  // Telemetry Cards
  const cardsY = netY + netH + 26;
  const cardGap = 26;
  const cardH = isVertical ? 186 : 196;
  const cardW = isVertical ? innerW : (innerW - cardGap) / 2;

  // Liquidity Card
  drawPanel(ctx, padX, cardsY, cardW, cardH, 16, 'rgba(14,21,34,0.92)', 'rgba(255,255,255,0.14)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(
    isId ? `TOTAL LIKUIDITAS GRUP (${reportingBase})` : `CONSOLIDATED LIQUIDITY (${reportingBase})`,
    padX + 32,
    cardsY + 46
  );
  ctx.font = `800 ${isVertical ? 44 : 46}px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(formatExposureAmount(stress.shockedTotalBase, reportingBase), padX + 32, cardsY + 114);
  ctx.font = `500 19px ${FONT_MONO}`;
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    `${isId ? 'Basis spot:' : 'Spot:'} ${formatExposureAmount(stress.unshockedTotalBase, reportingBase)}`,
    padX + 32,
    cardsY + 158
  );

  // Unrealized FX P&L Card
  const card2X = isVertical ? padX : padX + cardW + cardGap;
  const card2Y = isVertical ? cardsY + cardH + 22 : cardsY;
  drawPanel(ctx, card2X, card2Y, cardW, cardH, 16, 'rgba(14,21,34,0.92)', 'rgba(255,255,255,0.14)');
  ctx.textAlign = 'left';
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(isId ? 'SIMULASI STRES USD/IDR' : 'UNREALIZED FX P&L', card2X + 32, card2Y + 46);
  ctx.textAlign = 'right';
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText(`USD/IDR +${shockPct}%`, card2X + cardW - 32, card2Y + 46);

  ctx.textAlign = 'left';
  ctx.font = `800 ${isVertical ? 42 : 44}px ${FONT_MONO}`;
  ctx.fillStyle = shockPct === 0 ? '#CBD5E1' : '#7DD3FC';
  ctx.fillText(
    shockPct === 0 ? '— $0.00' : `▲ +${formatExposureAmount(stress.unrealizedFxPnlBase, reportingBase)}`,
    card2X + 32,
    card2Y + 114
  );

  // Stress bar
  const sBarY = card2Y + 148;
  const sBarW = cardW - 64;
  drawPanel(ctx, card2X + 32, sBarY, sBarW, 12, 6, 'rgba(255,255,255,0.10)');
  const sGrad = ctx.createLinearGradient(card2X + 32, 0, card2X + 32 + sBarW, 0);
  sGrad.addColorStop(0, '#3B82F6');
  sGrad.addColorStop(1, '#34D399');
  drawPanel(ctx, card2X + 32, sBarY, sBarW * (0.5 + shockT * 0.5), 12, 6, sGrad);

  // Currency Exposure Distribution Panel
  const distY = (isVertical ? card2Y + cardH : cardsY + cardH) + 22;
  const footerReserved = showCaptions ? (isVertical ? 265 : 210) : 96;
  const distH = h - footerReserved - distY;
  drawPanel(ctx, padX, distY, innerW, distH, 16, 'rgba(14,21,34,0.92)', 'rgba(255,255,255,0.14)');

  const currencies = ['USD', 'SGD', 'EUR', 'IDR'] as const;
  const dCols = isVertical ? 1 : 2;
  const dRows = Math.ceil(currencies.length / dCols);
  const cellW = (innerW - 64 - (dCols - 1) * 44) / dCols;
  const cellH = (distH - 56) / dRows;

  currencies.forEach((ccy, idx) => {
    const col = idx % dCols;
    const row = Math.floor(idx / dCols);
    const cx = padX + 32 + col * (cellW + 44);
    const cy = distY + 34 + row * cellH;
    const entry = stress.byCurrencyBase[ccy];
    const share =
      stress.shockedTotalBase > 0
        ? Math.round((entry.shocked / stress.shockedTotalBase) * 1000) / 10
        : 0;

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = `700 20px ${FONT_MONO}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(`${ccy} (${share.toFixed(1)}%)`, cx, cy + 20);

    ctx.textAlign = 'right';
    ctx.font = `600 19px ${FONT_MONO}`;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(formatExposureAmount(entry.shocked, reportingBase), cx + cellW, cy + 20);

    drawPanel(ctx, cx, cy + 36, cellW, 12, 4, 'rgba(255,255,255,0.10)');
    drawPanel(ctx, cx, cy + 36, cellW * Math.min(1, share / 100), 12, 4, '#34D399');
  });

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    isId ? 'Rekonsiliasi bank-of-record multi-entitas' : 'Direct multi-entity bank-of-record ledger',
    shockPct > 0 ? `+${stress.pnlPercent.toFixed(2)}% vs. spot` : 'Spot 18,390 IDR',
    '#7DD3FC'
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 06 — KYB LASER SCAN & RING-FENCED CUSTODY                            */
/* -------------------------------------------------------------------------- */
function renderScene06(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, assets, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  drawBackdrop(ctx, w, h, 'cobalt', progress, '#60A5FA');

  const headerBottom = drawSceneHeader(
    ctx,
    padX,
    isVertical ? 84 : 84,
    w,
    isId ? '06 // KESIAPAN KYB 2 MENIT & KUSTODI TERPISAH' : '06 // 2-MINUTE KYB ENGINE & RING-FENCED CUSTODY',
    isId ? 'Verifikasi KYB Instan & Kustodi Legal Terpisah.' : 'Deterministic KYB Readiness & Ring-Fenced Custody.',
    'ID: TRZ-2026-QMD6',
    '#60A5FA',
    isVertical
  );

  const idDocs = [
    'Nomor Induk Berusaha (NIB — OSS RBA)',
    'Akta Pendirian & Akta Perubahan Terakhir',
    'SK Pengesahan Kemenkumham (AHU)',
    'NPWP Badan (16-Digit / Coretax Matched)',
    'KTP/Paspor Direksi & Pemilik Manfaat (>25%)',
  ];

  const scanPct = Math.min(1, easeInOutQuart(Math.min(1, progress / 0.82)));
  const checkedCount = Math.min(idDocs.length, Math.floor(scanPct * (idDocs.length + 0.5)));

  const innerW = w - padX * 2;
  const bodyY = headerBottom + 24;
  const footerReserved = showCaptions ? (isVertical ? 265 : 210) : 96;
  const availH = h - footerReserved - bodyY;

  const leftW = isVertical ? innerW : innerW * 0.58;
  const leftH = isVertical ? availH * 0.56 : availH;

  // Left: KYB Dossier Panel
  drawPanel(ctx, padX, bodyY, leftW, leftH, 16, 'rgba(13,19,31,0.92)', 'rgba(255,255,255,0.14)');

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 17px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText('KYB READINESS DOSSIER · VERIFIED', padX + 32, bodyY + 42);
  ctx.font = `700 28px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('PT Nusantara Global Trade', padX + 32, bodyY + 80);

  // Tier pill
  drawPanel(ctx, padX + leftW - 220, bodyY + 22, 188, 66, 10, 'rgba(6,78,59,0.40)', 'rgba(52,211,153,0.40)');
  ctx.textAlign = 'right';
  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText('TIER', padX + leftW - 48, bodyY + 46);
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('Scale ($79/mo)', padX + leftW - 48, bodyY + 74);

  const listTop = bodyY + 114;
  const rowGap = 14;
  const rowH = (leftH - 140 - rowGap * (idDocs.length - 1)) / idDocs.length;

  idDocs.forEach((doc, idx) => {
    const done = idx < checkedCount;
    const ry = listTop + idx * (rowH + rowGap);
    drawPanel(
      ctx,
      padX + 28,
      ry,
      leftW - 56,
      rowH,
      9,
      done ? 'rgba(6,78,59,0.28)' : 'rgba(255,255,255,0.03)',
      done ? 'rgba(52,211,153,0.38)' : 'rgba(255,255,255,0.08)',
      1.5
    );
    ctx.beginPath();
    ctx.arc(padX + 54, ry + rowH / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#34D399' : '#475569';
    ctx.fill();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `500 20px ${FONT_DISPLAY}`;
    ctx.fillStyle = done ? '#F8FAFC' : '#64748B';
    ctx.fillText(doc, padX + 76, ry + rowH / 2);

    ctx.textAlign = 'right';
    ctx.font = `700 17px ${FONT_MONO}`;
    ctx.fillStyle = done ? '#34D399' : '#475569';
    ctx.fillText(done ? 'VERIFIED' : 'PENDING', padX + leftW - 48, ry + rowH / 2);
  });

  // Sweeping emerald verification laser across dossier
  if (scanPct < 0.99) {
    const laserY = bodyY + scanPct * leftH;
    ctx.save();
    ctx.shadowColor = 'rgba(52,211,153,0.85)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#34D399';
    ctx.fillRect(padX + 2, laserY, leftW - 4, 4);
    ctx.restore();
  }

  // Right / Bottom: FIDO2 Key Photo + 3-Jurisdiction Custody
  const rightX = isVertical ? padX : padX + leftW + 32;
  const rightY = isVertical ? bodyY + leftH + 26 : bodyY;
  const rightW = isVertical ? innerW : innerW - leftW - 32;
  const rightH = isVertical ? availH - leftH - 26 : availH;

  const photoH = rightH * 0.44;
  ctx.save();
  roundRect(ctx, rightX, rightY, rightW, photoH, 16);
  ctx.clip();
  ctx.fillStyle = '#0D131F';
  ctx.fillRect(rightX, rightY, rightW, photoH);
  drawImageCover(ctx, assets.fidoKey, rightX, rightY, rightW, photoH, 1.04, 0.88);
  const photoScrim = ctx.createLinearGradient(0, rightY, 0, rightY + photoH);
  photoScrim.addColorStop(0, 'rgba(7,9,13,0.08)');
  photoScrim.addColorStop(1, 'rgba(7,9,13,0.90)');
  ctx.fillStyle = photoScrim;
  ctx.fillRect(rightX, rightY, rightW, photoH);
  ctx.restore();
  roundRect(ctx, rightX, rightY, rightW, photoH, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('FIDO2 / WebAuthn Hardware Key', rightX + 28, rightY + photoH - 26);

  // Custody box
  const custY = rightY + photoH + 24;
  const custH = rightH - photoH - 24;
  drawPanel(ctx, rightX, custY, rightW, custH, 16, 'rgba(13,19,31,0.92)', 'rgba(255,255,255,0.14)');

  const custodyRows = [
    { title: 'US FDIC Sweep', badge: 'Up to $5M', color: '#34D399' },
    { title: 'SG MAS PSA s.23', badge: 'Tier-1 Trust', color: '#94A3B8' },
    { title: 'ID BI PJP & OJK', badge: 'UU PDP 27/2022', color: '#94A3B8' },
  ];
  const cRowH = custH / custodyRows.length;
  custodyRows.forEach((cr, idx) => {
    const cy = custY + idx * cRowH;
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath();
      ctx.moveTo(rightX + 28, cy);
      ctx.lineTo(rightX + rightW - 28, cy);
      ctx.stroke();
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `700 22px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(cr.title, rightX + 32, cy + cRowH / 2);

    ctx.textAlign = 'right';
    ctx.font = `700 19px ${FONT_MONO}`;
    ctx.fillStyle = cr.color;
    ctx.fillText(cr.badge, rightX + rightW - 32, cy + cRowH / 2);
  });

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    'SOC 2 Type II · PCI DSS v4.0.1 · ISO/IEC 27001:2022',
    'Accurate Online · Mekari Jurnal · Xero · NetSuite',
    '#94A3B8'
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 07 — EDITORIAL CLOSING FINALE                                        */
/* -------------------------------------------------------------------------- */
function renderScene07(p: CanvasRenderParams) {
  const { ctx, width: w, height: h, locale, progress, assets, showCaptions } = p;
  const isId = locale === 'id';
  const isVertical = p.aspect === '9:16';
  const padX = isVertical ? 58 : 104;

  ctx.fillStyle = '#07090D';
  ctx.fillRect(0, 0, w, h);

  drawImageCover(ctx, assets.atrium, 0, 0, w, h, 1.02 + progress * 0.07, 0.25);
  const scrim = ctx.createLinearGradient(0, h, 0, 0);
  scrim.addColorStop(0, 'rgba(7,9,13,0.97)');
  scrim.addColorStop(0.55, 'rgba(7,9,13,0.85)');
  scrim.addColorStop(1, 'rgba(7,9,13,0.55)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  // Top progress hairline
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 0, w, 5);
  ctx.fillStyle = '#34D399';
  ctx.fillRect(0, 0, w * progress, 5);

  // Top Signature
  const topY = isVertical ? 84 : 84;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `700 19px ${FONT_MONO}`;
  ctx.fillStyle = '#34D399';
  ctx.fillText('07 // ENGLISH · BAHASA INDONESIA · 10 LIVE ROUTES', padX, topY);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('MERIDIAN TREASURY', w - padX, topY);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(padX, topY + 24);
  ctx.lineTo(w - padX, topY + 24);
  ctx.stroke();

  // Headline
  const heroY = isVertical ? 260 : 255;
  const titleT = easeOutCubic(Math.min(1, progress / 0.28));
  ctx.save();
  ctx.globalAlpha = titleT;
  ctx.font = `800 ${isVertical ? 64 : 80}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#F8FAFC';
  const headlineEndY = drawWrappedText(
    ctx,
    isId
      ? 'Satu Buku Besar Institusional untuk CFO Modern.'
      : 'One Institutional Ledger for Modern Finance Leaders.',
    padX,
    heroY + (1 - titleT) * 34,
    isVertical ? w - padX * 2 : 1420,
    isVertical ? 76 : 90
  );
  ctx.restore();

  const barY = headlineEndY + 22;
  const barW = 440;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, barY, barW, 4);
  const bg = ctx.createLinearGradient(padX, 0, padX + barW, 0);
  bg.addColorStop(0, '#34D399');
  bg.addColorStop(1, '#60A5FA');
  ctx.fillStyle = bg;
  ctx.fillRect(padX, barY, barW * easeOutCubic(Math.min(1, progress / 0.5)), 4);

  // 3 Executive Proof Cards
  const proofs = [
    {
      metric: '+$189.4K',
      label: isId ? 'Imbal Hasil 24 Bln · Cloud SaaS' : '24-Mo Incremental Yield · SaaS',
      person: 'Kenji Takahashi',
      img: assets.execKenji,
    },
    {
      metric: '$68.4K/yr',
      label: isId ? 'Hemat FX Ekspor ID–EU' : 'Reclaimed FX · ID–EU Exporter',
      person: 'Hendra Wijaya',
      img: assets.execHendra,
    },
    {
      metric: '4.5 Days',
      label: isId ? 'Tutup Buku Lebih Cepat' : 'Faster Month-End ERP Close',
      person: 'Marcus Tan',
      img: assets.execMarcus,
    },
  ];

  const innerW = w - padX * 2;
  const proofY = barY + 56;
  const pCols = isVertical ? 1 : 3;
  const pGap = 24;
  const pCardW = (innerW - pGap * (pCols - 1)) / pCols;
  const pCardH = isVertical ? 156 : 162;

  proofs.forEach((item, idx) => {
    const startT = 0.08 + idx * 0.08;
    const cardAlpha = easeOutCubic(Math.min(1, Math.max(0, (progress - startT) / 0.16)));
    const cx = isVertical ? padX : padX + idx * (pCardW + pGap);
    const cy = isVertical ? proofY + idx * (pCardH + 22) : proofY;

    ctx.save();
    ctx.globalAlpha = cardAlpha;
    drawPanel(ctx, cx, cy + (1 - cardAlpha) * 20, pCardW, pCardH, 14, 'rgba(13,19,31,0.92)', 'rgba(255,255,255,0.14)');

    const avSize = 96;
    const avX = cx + 26;
    const avY = cy + (1 - cardAlpha) * 20 + (pCardH - avSize) / 2;
    ctx.save();
    roundRect(ctx, avX, avY, avSize, avSize, 12);
    ctx.clip();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(avX, avY, avSize, avSize);
    drawImageCover(ctx, item.img, avX, avY, avSize, avSize, 1.02, 1);
    ctx.restore();

    const tx = avX + avSize + 24;
    const ty = cy + (1 - cardAlpha) * 20;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 34px ${FONT_MONO}`;
    ctx.fillStyle = '#34D399';
    ctx.fillText(item.metric, tx, ty + 58);

    ctx.font = `600 20px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(item.label, tx, ty + 96);

    ctx.font = `500 18px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(item.person, tx, ty + 128);
    ctx.restore();
  });

  // Finale CTA Visual Bar
  const ctaY = isVertical ? proofY + 3 * (pCardH + 22) + 26 : proofY + pCardH + 48;
  drawPanel(ctx, padX, ctaY, isVertical ? 360 : 340, 66, 10, '#1D4ED8');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 22px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    isId ? 'Mulai Aplikasi KYB →' : 'Start KYB Application →',
    padX + (isVertical ? 180 : 170),
    ctaY + 33
  );

  drawPanel(
    ctx,
    padX + (isVertical ? 384 : 364),
    ctaY,
    isVertical ? 310 : 280,
    66,
    10,
    'rgba(255,255,255,0.06)',
    'rgba(255,255,255,0.22)',
    1.5
  );
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(
    isId ? 'Buka Live Sandbox' : 'Open Live Sandbox',
    padX + (isVertical ? 384 + 155 : 364 + 140),
    ctaY + 33
  );

  drawFooterStrip(
    ctx,
    padX,
    h - (showCaptions ? (isVertical ? 204 : 154) : 44),
    w,
    'meridiantreasury.example',
    'SINGAPORE · JAKARTA · DELAWARE',
    '#34D399'
  );
}

/* -------------------------------------------------------------------------- */
/* PUBLIC DISPATCHER                                                          */
/* -------------------------------------------------------------------------- */
export function renderShowcaseSceneToCanvas(params: CanvasRenderParams) {
  const { ctx, width, height, sceneId, showCaptions, captionText, aspect } = params;
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  switch (sceneId) {
    case 'opening':
      renderScene01(params);
      break;
    case 'fx-engine':
      renderScene02(params);
      break;
    case 'treasury-curve':
      renderScene03(params);
      break;
    case 'corporate-card':
      renderScene04(params);
      break;
    case 'multi-entity':
      renderScene05(params);
      break;
    case 'kyb-custody':
      renderScene06(params);
      break;
    case 'closing-finale':
      renderScene07(params);
      break;
  }

  if (showCaptions && captionText) {
    drawLowerThirdCaption(ctx, width, height, captionText, aspect === '9:16');
  }

  ctx.restore();
}
