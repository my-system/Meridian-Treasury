'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Landmark,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';
import {
  AspectPreset,
  ShowcaseSceneId,
  easeInOutQuart,
  easeOutCubic,
} from '@/lib/showcase/storyboard';
import {
  calculateFxSavings,
  formatMinorCurrency,
  majorToMinor,
} from '@/lib/finance/fx-engine';
import {
  buildMonotoneSvgPath,
  simulateTreasuryRunway,
} from '@/lib/finance/treasury-engine';
import {
  computeMultiEntityStress,
  formatExposureAmount,
} from '@/lib/finance/fx-exposure-engine';
import { useTreasurySession } from '@/components/providers/TreasurySessionProvider';

interface SceneProps {
  locale: Locale;
  sceneId: ShowcaseSceneId;
  sceneProgress: number; // 0..1
  aspect: AspectPreset;
  showCaptions: boolean;
  captionText: string;
  onReplay: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Shared architectural cinema frame backdrop: obsidian canvas, micro dot-matrix,
 * directional studio light shaft, and subtle corner framing reticles.
 */
function BroadcastBackdrop({
  accent = 'emerald',
}: {
  accent?: 'emerald' | 'cobalt' | 'dual';
}) {
  return (
    <>
      {/* Subtle architectural coordinate micro-grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148,163,184,0.45) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Directional volumetric studio spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            accent === 'emerald'
              ? 'radial-gradient(ellipse 70% 55% at 80% 10%, rgba(16,185,129,0.16) 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 15% 95%, rgba(29,78,216,0.14) 0%, transparent 65%)'
              : accent === 'cobalt'
                ? 'radial-gradient(ellipse 70% 55% at 20% 10%, rgba(59,130,246,0.18) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 88% 90%, rgba(16,185,129,0.12) 0%, transparent 65%)'
                : 'radial-gradient(ellipse 65% 50% at 18% 12%, rgba(29,78,216,0.18) 0%, transparent 62%), radial-gradient(ellipse 60% 50% at 85% 85%, rgba(52,211,153,0.16) 0%, transparent 62%)',
        }}
      />

      {/* Subtle cinematic vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 90px rgba(0,0,0,0.65)',
        }}
      />

      {/* Corner registration hairlines */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/20"
      />
    </>
  );
}

/**
 * Broadcast lower-third caption overlay synchronized with the active VO line
 */
function BroadcastCaptionOverlay({
  text,
  isVertical,
}: {
  text: string;
  isVertical: boolean;
}) {
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none absolute inset-x-0 z-30 flex justify-center px-4 ${
        isVertical ? 'bottom-3' : 'bottom-4'
      }`}
    >
      <div
        className={`max-w-[92%] rounded-[6px] border border-white/12 bg-[#07090D]/86 px-3.5 py-1.5 text-center backdrop-blur-md shadow-lg ${
          isVertical ? 'text-[11px] leading-snug' : 'max-w-[78%] text-[12px] sm:text-[13px] leading-snug'
        } text-[#F8FAFC]`}
      >
        {text}
      </div>
    </div>
  );
}

export function ShowcaseSceneRenderer({
  locale,
  sceneId,
  sceneProgress,
  aspect,
  showCaptions,
  captionText,
  onReplay,
}: SceneProps) {
  const isVertical = aspect === '9:16';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07090D]">
      {sceneId === 'opening' && (
        <Scene01Opening locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'fx-engine' && (
        <Scene02FxEngine locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'treasury-curve' && (
        <Scene03TreasuryCurve locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'corporate-card' && (
        <Scene04CorporateCard locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'multi-entity' && (
        <Scene05MultiEntity locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'kyb-custody' && (
        <Scene06KybCustody locale={locale} progress={sceneProgress} isVertical={isVertical} showCaptions={showCaptions} />
      )}
      {sceneId === 'closing-finale' && (
        <Scene07ClosingFinale
          locale={locale}
          progress={sceneProgress}
          isVertical={isVertical}
          showCaptions={showCaptions}
          onReplay={onReplay}
        />
      )}

      {showCaptions && <BroadcastCaptionOverlay text={captionText} isVertical={isVertical} />}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 01 — CINEMATIC OPENING TITLE SEQUENCE                                */
/* -------------------------------------------------------------------------- */
function Scene01Opening({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';
  const cameraScale = 1.03 + progress * 0.08;
  const sheenPos = -30 + progress * 160;
  const pairs = [
    { pair: 'USD/IDR', rate: '18,390' },
    { pair: 'EUR/USD', rate: '1.1000' },
    { pair: 'SGD/IDR', rate: '14,310' },
    { pair: 'GBP/USD', rate: '1.3120' },
    { pair: 'USD/JPY', rate: '155.20' },
    { pair: 'AUD/USD', rate: '0.6640' },
  ];
  const unlockedCount = Math.min(pairs.length, Math.max(1, Math.floor(progress * 9)));

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        showCaptions ? (isVertical ? 'pb-14' : 'pb-14') : ''
      }`}
    >
      {/* Slow Ken Burns Macro Skyline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          transform: `scale(${cameraScale.toFixed(4)})`,
          transition: 'transform 120ms linear',
        }}
      >
        <img
          src="/assets/aistudio/Singapore_waterfront_skyscrapers__2ca07bd6_e9efd849.jpg"
          alt="Singapore financial district skyline"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#07090D] via-[#07090D]/80 to-[#07090D]/40" />
      </div>

      <BroadcastBackdrop accent="dual" />

      {/* Animated Architectural Blueprint Grid Lines */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 1280 720"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="110"
          x2={Math.min(1280, progress * 2200)}
          y2="110"
          stroke="url(#s1LineGrad)"
          strokeWidth="1"
        />
        <line
          x1="1280"
          y1="600"
          x2={Math.max(0, 1280 - progress * 2200)}
          y2="600"
          stroke="url(#s1LineGrad)"
          strokeWidth="1"
        />
        <line
          x1="420"
          y1="0"
          x2="420"
          y2={Math.min(720, progress * 1400)}
          stroke="#1E293B"
          strokeWidth="1"
        />
        <line
          x1="860"
          y1="720"
          x2="860"
          y2={Math.max(0, 720 - progress * 1400)}
          stroke="#1E293B"
          strokeWidth="1"
        />
        <defs>
          <linearGradient id="s1LineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#34D399" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top Editorial Broadcast Header */}
      <div
        className={`relative z-10 flex items-center justify-between border-b border-white/10 ${
          isVertical ? 'px-4 py-3.5' : 'px-8 py-5'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="flex items-center gap-2.5"
        >
          <span className="h-2 w-2 rounded-[2px] bg-[#34D399]" aria-hidden="true" />
          <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-[17px]">
            Meridian Treasury
          </span>
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-ledger text-[10px] tracking-widest text-[#94A3B8] sm:text-[11px]"
        >
          SG · ID · US · INTERBANK LEDGER
        </motion.span>
      </div>

      {/* Center Split-Mask Kinetic Hero Title */}
      <div
        className={`relative z-10 my-auto ${
          isVertical ? 'px-5' : 'max-w-4xl px-8 sm:px-10'
        }`}
      >
        <div className="overflow-hidden">
          <motion.p
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="font-ledger text-[11px] font-semibold tracking-[0.14em] text-[#34D399]"
          >
            {isId
              ? '01 // INFRASTRUKTUR TREASURI KORPORAT'
              : '01 // INSTITUTIONAL TREASURY INFRASTRUCTURE'}
          </motion.p>
        </div>

        <div className="mt-3 overflow-hidden">
          <motion.h2
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.78, delay: 0.18, ease: EASE_OUT_EXPO }}
            className={`font-display font-bold leading-[1.03] tracking-[-0.035em] text-balance ${
              isVertical ? 'text-[30px]' : 'text-[34px] sm:text-[48px] lg:text-[54px]'
            }`}
            style={{
              backgroundImage: `linear-gradient(105deg, #F8FAFC ${Math.max(0, sheenPos - 25)}%, #FFFFFF ${sheenPos}%, #94A3B8 ${Math.min(100, sheenPos + 35)}%, #F8FAFC 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {isId ? 'Treasuri Multi-Mata Uang.' : 'Multi-Currency Treasury.'}
          </motion.h2>
        </div>

        <div className="overflow-hidden">
          <motion.h2
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.78, delay: 0.32, ease: EASE_OUT_EXPO }}
            className={`font-display font-bold leading-[1.05] tracking-[-0.035em] text-[#34D399] ${
              isVertical ? 'text-[28px]' : 'text-[32px] sm:text-[46px] lg:text-[52px]'
            }`}
          >
            {isId ? 'Tanpa Spread Tersembunyi.' : 'Zero Hidden Spreads.'}
          </motion.h2>
        </div>

        {/* Animated emerald hairline accent sweep */}
        <div className="mt-4 h-[2px] w-full max-w-[260px] overflow-hidden bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#34D399] via-[#60A5FA] to-transparent"
            style={{ width: `${Math.min(100, easeOutCubic(progress / 0.55) * 100)}%` }}
          />
        </div>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.45, ease: EASE_OUT_EXPO }}
          className={`mt-3.5 max-w-xl leading-relaxed text-[#CBD5E1] ${
            isVertical ? 'text-[12px]' : 'text-[14px] sm:text-[16px]'
          }`}
        >
          {isId
            ? '7 rekening mata uang lokal · konversi kurs antarbank mulai 25 bps · kartu titanium · imbal hasil pasar uang institusional.'
            : '7 local currency accounts · interbank FX from 25 bps · programmable titanium cards · sovereign money market yield.'}
        </motion.p>
      </div>

      {/* Bottom Live Spot Exchange Rate Telemetry Strip */}
      <div
        className={`relative z-10 border-t border-white/10 bg-[#0B1018]/80 backdrop-blur-md ${
          isVertical ? 'px-4 py-2.5' : 'px-8 py-3'
        }`}
      >
        <div
          className={`grid gap-2 font-ledger ${
            isVertical ? 'grid-cols-2 text-[10px]' : 'grid-cols-6 text-[11px]'
          }`}
        >
          {(isVertical ? pairs.slice(0, 4) : pairs).map((item, idx) => {
            const active = idx < unlockedCount;
            return (
              <div
                key={item.pair}
                className={`flex items-center justify-between rounded-[4px] border px-2 py-1 transition-opacity duration-300 ${
                  active
                    ? 'border-[#34D399]/30 bg-[#34D399]/10 text-[#F8FAFC] opacity-100'
                    : 'border-white/5 bg-white/[0.02] text-[#64748B] opacity-40'
                }`}
              >
                <span className="font-semibold">{item.pair}</span>
                <span className={active ? 'text-[#34D399]' : 'text-[#64748B]'}>
                  {item.rate}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 02 — INTERBANK FX CORRIDOR & 3D LIQUIDITY BRIDGE                     */
/* -------------------------------------------------------------------------- */
function Scene02FxEngine({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';

  const benchmark = useMemo(
    () => calculateFxSavings('USD', 'IDR', majorToMinor(50_000, 'USD'), 'LOCAL_RAIL', 'MONTHLY'),
    []
  );

  const countT = easeOutCubic(Math.min(1, progress / 0.65));
  const animatedSavingsUsd = (Number(benchmark.annualSavingsSendMinor) / 100) * countT;
  const animatedMeridianIdr = Math.round(Number(benchmark.recipientPlatformMinor) * countT);
  const animatedBankIdr = Math.round(Number(benchmark.recipientBankMinor) * countT);

  // 3 flowing photon pulses traveling smoothly across the liquidity corridor rail
  const pulse1 = (progress * 1.9) % 1;
  const pulse2 = (progress * 1.9 + 0.33) % 1;
  const pulse3 = (progress * 1.9 + 0.66) % 1;

  const tiltDeg = (1 - easeOutCubic(Math.min(1, progress / 0.35))) * 5;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      <BroadcastBackdrop accent="cobalt" />

      {/* Top Broadcast Header */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#60A5FA] sm:text-[11px]">
            {isId ? '02 // MESIN KURS ANTARBANK · BIGINT 10¹²' : '02 // INTERBANK FX ENGINE · BIGINT 10¹²'}
          </p>
          <h2
            className={`mt-0.5 font-display font-bold tracking-[-0.025em] text-[#F8FAFC] ${
              isVertical ? 'text-[19px]' : 'text-[22px] sm:text-[28px]'
            }`}
          >
            {isId ? 'Audit Setiap Basis Poin Sebelum Transfer.' : 'Audit Every Basis Point Before You Wire.'}
          </h2>
        </div>
        <span className="font-ledger text-[11px] text-[#94A3B8]">
          1 USD = 18,390.00 IDR · $50K/mo
        </span>
      </div>

      {/* Live Animated SVG Liquidity Corridor Bridge */}
      <div className="relative z-10 mt-2 rounded-[10px] border border-white/10 bg-[#0D131F]/80 px-4 py-3 backdrop-blur-md">
        <div className="grid grid-cols-12 items-center gap-2">
          <div className="col-span-4 rounded-[6px] border border-[#60A5FA]/35 bg-[#1D4ED8]/15 px-2.5 py-2">
            <p className="font-ledger text-[9px] text-[#93C5FD]">USD VAULT · ORIGIN</p>
            <p className={`font-ledger font-bold text-[#F8FAFC] ${isVertical ? 'text-[13px]' : 'text-[16px]'}`}>
              $50,000.00
            </p>
          </div>

          <div className="col-span-4 flex flex-col items-center">
            <svg viewBox="0 0 220 44" className="h-9 w-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="fxBridgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <path
                d="M 4 22 C 65 6, 155 38, 216 22"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3"
              />
              <path
                d="M 4 22 C 65 6, 155 38, 216 22"
                fill="none"
                stroke="url(#fxBridgeGrad)"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              {[pulse1, pulse2, pulse3].map((p, i) => {
                const x = 4 + p * 212;
                const y = 22 - Math.sin(p * Math.PI * 2) * 8;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r="6" fill="#34D399" opacity="0.25" />
                    <circle cx={x} cy={y} r="3" fill="#F8FAFC" />
                  </g>
                );
              })}
            </svg>
            <span className="font-ledger text-[9px] font-semibold text-[#34D399]">
              45 bps · T+0 BI-FAST
            </span>
          </div>

          <div className="col-span-4 rounded-[6px] border border-[#34D399]/40 bg-[#064E3B]/25 px-2.5 py-2 text-right">
            <p className="font-ledger text-[9px] text-[#6EE7B7]">IDR VAULT · RECEIVED</p>
            <p className={`font-ledger font-bold text-[#34D399] ${isVertical ? 'text-[11px]' : 'text-[15px]'}`}>
              Rp {animatedMeridianIdr.toLocaleString('en-US')}
            </p>
          </div>
        </div>
      </div>

      {/* 3D Perspective Comparison Stage */}
      <div
        className={`relative z-10 my-auto grid gap-3 py-2 ${
          isVertical ? 'grid-cols-1' : 'grid-cols-12 items-stretch'
        }`}
        style={{
          perspective: '1000px',
        }}
      >
        {/* Left: Giant Luminous Savings Terminal */}
        <div
          className={`flex flex-col justify-between rounded-[10px] border border-[#34D399]/35 bg-gradient-to-br from-[#064E3B]/40 via-[#0D1622] to-[#0B1018] ${
            isVertical ? 'p-3.5' : 'col-span-5 p-5'
          }`}
          style={{
            transform: `rotateX(${tiltDeg.toFixed(2)}deg)`,
            transition: 'transform 120ms linear',
          }}
        >
          <div>
            <p className="font-ledger text-[10px] font-semibold tracking-wider text-[#6EE7B7]">
              {isId ? 'PENGHEMATAN TAHUNAN VS. BANK' : 'ANNUALIZED SAVINGS VS. BANK'}
            </p>
            <p
              className={`mt-1.5 font-ledger font-bold leading-none tracking-tight text-[#F8FAFC] ${
                isVertical ? 'text-[28px]' : 'text-[36px] sm:text-[40px]'
              }`}
            >
              ${animatedSavingsUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="mt-2 font-ledger text-[12px] font-semibold text-[#34D399]">
              ▲ -86.4% {isId ? 'biaya FX' : 'FX drag'} · $1,433.88 / transfer
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5 font-ledger text-[10px] text-[#CBD5E1]">
            <span>{isId ? 'Jalur Lokal $0' : 'Local Rail $0'}</span>
            <span aria-hidden="true">·</span>
            <span>0 bps {isId ? 'Akhir Pekan' : 'Weekend Markup'}</span>
          </div>
        </div>

        {/* Right: Dual Live Payout Bar Duel */}
        <div className={`flex flex-col justify-between gap-2.5 ${isVertical ? '' : 'col-span-7'}`}>
          {/* Meridian Winner Bar */}
          <div className="rounded-[10px] border border-[#34D399]/30 bg-[#0D1420]/90 p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[13px] font-bold text-[#F8FAFC]">
                Meridian Treasury (BI-FAST)
              </span>
              <span className="font-ledger text-[11px] font-semibold text-[#34D399]">
                45 bps · $0 wire
              </span>
            </div>
            <p className={`mt-1 font-ledger font-bold text-[#F8FAFC] ${isVertical ? 'text-[18px]' : 'text-[22px]'}`}>
              Rp {animatedMeridianIdr.toLocaleString('en-US')}
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-white/10">
              <div
                className="h-full rounded-[2px] bg-gradient-to-r from-[#047857] to-[#34D399]"
                style={{ width: `${Math.min(100, countT * 100)}%` }}
              />
            </div>
          </div>

          {/* Commercial Bank Legacy Bar */}
          <div className="rounded-[10px] border border-white/10 bg-[#0D131E]/70 p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[13px] font-semibold text-[#94A3B8]">
                {isId ? 'Bank Komersial (SWIFT TT)' : 'Commercial Bank (SWIFT Wire)'}
              </span>
              <span className="font-ledger text-[11px] font-semibold text-[#FB923C]">
                ▼ 320 bps · $35 + $25 lifting
              </span>
            </div>
            <p className={`mt-1 font-ledger font-semibold text-[#94A3B8] ${isVertical ? 'text-[18px]' : 'text-[22px]'}`}>
              Rp {animatedBankIdr.toLocaleString('en-US')}
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-white/5">
              <div
                className="h-full rounded-[2px] bg-[#64748B]"
                style={{ width: `${Math.min(96.5, countT * 96.5)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Audit Line */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 pt-2 font-ledger text-[10px] text-[#94A3B8]">
        <span className="truncate">
          {isId
            ? 'Penerima memperoleh +Rp 26,369,053 lebih tinggi per bulan'
            : 'Beneficiary receives +Rp 26,369,053 more every month'}
        </span>
        <span className="shrink-0 font-semibold text-[#34D399]">
          {formatMinorCurrency(benchmark.recipientPlatformMinor, 'IDR')}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 03 — BLOOMBERG/STRIPE TREASURY YIELD & LIVE SCANLINE SPLINE          */
/* -------------------------------------------------------------------------- */
function Scene03TreasuryCurve({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';

  const sim = useMemo(
    () =>
      simulateTreasuryRunway({
        initialCashUsd: 5_000_000,
        monthlyBurnUsd: 175_000,
        weights: { USD: 70, SGD: 20, EUR: 10 },
        horizonMonths: 24,
      }),
    []
  );

  const chartData = useMemo(() => {
    const w = 640;
    const h = 210;
    const padL = 42;
    const padR = 20;
    const padT = 18;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxVal = Math.max(
      ...sim.series.map((p) => Math.max(p.treasuryBalance, p.legacyBalance))
    );

    const toX = (month: number) => padL + (month / 24) * plotW;
    const toY = (val: number) =>
      padT + plotH - (val / Math.max(1, maxVal)) * plotH;

    const meridianPts = sim.series.map((p) => ({ x: toX(p.month), y: toY(p.treasuryBalance) }));
    const bankPts = sim.series.map((p) => ({ x: toX(p.month), y: toY(p.legacyBalance) }));

    const meridianPath = buildMonotoneSvgPath(meridianPts);
    const bankPath = buildMonotoneSvgPath(bankPts);
    const baselineY = padT + plotH;
    const meridianAreaPath = `${meridianPath} L ${meridianPts[meridianPts.length - 1].x} ${baselineY} L ${meridianPts[0].x} ${baselineY} Z`;

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      baselineY,
      meridianPts,
      bankPts,
      meridianPath,
      meridianAreaPath,
      bankPath,
    };
  }, [sim]);

  const drawT = easeInOutQuart(Math.min(1, progress / 0.78));
  const animatedYield = Math.round(sim.incrementalCashUsd * drawT);
  const animatedDays = Math.round(
    (sim.runwayExtensionDays === 'INFINITE' ? 33 : sim.runwayExtensionDays) * drawT
  );
  const blendedNetApyPct = sim.netApy * 100;

  // Interpolated active cursor point sliding along the exact curve
  const exactIdx = drawT * (chartData.meridianPts.length - 1);
  const lowIdx = Math.floor(exactIdx);
  const highIdx = Math.min(chartData.meridianPts.length - 1, lowIdx + 1);
  const frac = exactIdx - lowIdx;
  const cursorX =
    chartData.meridianPts[lowIdx].x +
    (chartData.meridianPts[highIdx].x - chartData.meridianPts[lowIdx].x) * frac;
  const cursorY =
    chartData.meridianPts[lowIdx].y +
    (chartData.meridianPts[highIdx].y - chartData.meridianPts[lowIdx].y) * frac;
  const liveMonth = Math.round(drawT * 24);

  // Donut gauge stroke calculations (radius 22, circumference ~138.2)
  const circ = 2 * Math.PI * 22;
  const usdArc = circ * 0.7 * drawT;
  const sgdArc = circ * 0.2 * drawT;
  const eurArc = circ * 0.1 * drawT;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      <BroadcastBackdrop accent="emerald" />

      {/* Header + Live Allocation Donut */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <p className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#34D399] sm:text-[11px]">
            {isId ? '03 // SIMULATOR YIELD TREASURI & RUNWAY' : '03 // TREASURY YIELD & CASH RUNWAY'}
          </p>
          <h2
            className={`mt-0.5 font-display font-bold tracking-[-0.025em] text-[#F8FAFC] ${
              isVertical ? 'text-[18px]' : 'text-[22px] sm:text-[28px]'
            }`}
          >
            {isId ? '$5M Kas Menganggur Bekerja Otomatis.' : '$5M Idle Reserves Working Automatically.'}
          </h2>
        </div>

        {/* Animated Allocation Ring */}
        {!isVertical && (
          <div className="flex items-center gap-2.5 rounded-[8px] border border-white/10 bg-[#0E1522] px-3 py-1.5">
            <svg viewBox="0 0 56 56" className="h-10 w-10 -rotate-90" aria-hidden="true">
              <circle cx="28" cy="28" r="22" fill="none" stroke="#1E293B" strokeWidth="5.5" />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="#34D399"
                strokeWidth="5.5"
                strokeDasharray={`${usdArc} ${circ}`}
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="#60A5FA"
                strokeWidth="5.5"
                strokeDasharray={`${sgdArc} ${circ}`}
                strokeDashoffset={-usdArc}
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="5.5"
                strokeDasharray={`${eurArc} ${circ}`}
                strokeDashoffset={-(usdArc + sgdArc)}
              />
            </svg>
            <div className="font-ledger text-[10px] leading-tight">
              <p className="text-[#34D399]">70% USD · 3.95%</p>
              <p className="text-[#60A5FA]">20% SGD · 2.55%</p>
              <p className="text-[#CBD5E1]">10% EUR · 2.15%</p>
            </div>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className={`relative z-10 mt-2.5 grid gap-2.5 ${isVertical ? 'grid-cols-2' : 'grid-cols-3'}`}>
        <div className="rounded-[8px] border border-[#34D399]/35 bg-[#064E3B]/30 px-3.5 py-2.5">
          <p className="font-ledger text-[10px] text-[#6EE7B7]">
            {isId ? 'TAMBAHAN KAS (24 BLN)' : 'INCREMENTAL CASH (24M)'}
          </p>
          <p className={`mt-0.5 font-ledger font-bold text-[#34D399] ${isVertical ? 'text-[19px]' : 'text-[24px]'}`}>
            +${animatedYield.toLocaleString('en-US')}
          </p>
        </div>

        <div className="rounded-[8px] border border-[#60A5FA]/30 bg-[#1D4ED8]/15 px-3.5 py-2.5">
          <p className="font-ledger text-[10px] text-[#93C5FD]">
            {isId ? 'EKSTENSI RUNWAY' : 'RUNWAY EXTENSION'}
          </p>
          <p className={`mt-0.5 font-ledger font-bold text-[#F8FAFC] ${isVertical ? 'text-[19px]' : 'text-[24px]'}`}>
            +{animatedDays} {isId ? 'Hari' : 'Days'}
          </p>
        </div>

        {!isVertical && (
          <div className="rounded-[8px] border border-white/12 bg-[#0E1522] px-3.5 py-2.5">
            <p className="font-ledger text-[10px] text-[#94A3B8]">
              {isId ? 'IMBAL HASIL BERSIH' : 'BLENDED NET APY'}
            </p>
            <p className="mt-0.5 font-ledger text-[24px] font-bold text-[#F8FAFC]">
              {blendedNetApyPct.toFixed(2)}%
            </p>
          </div>
        )}
      </div>

      {/* Live Fritsch-Carlson Spline with Emerald Area Fill & Moving Scanline */}
      <div className="relative z-10 my-auto mt-2.5 rounded-[10px] border border-white/12 bg-[#0B111C]/90 p-3.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-ledger text-[10px]">
          <span className="text-[#CBD5E1]">
            {isId ? 'TRAJEKTORI SALDO 24 BULAN (MONOTONE SPLINE)' : '24-MONTH LIQUIDITY TRAJECTORY (MONOTONE SPLINE)'}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-[#34D399]">━━ Meridian MMF</span>
            <span className="text-[#64748B]">┄┄ Checking 0.05%</span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${chartData.w} ${chartData.h}`}
          className={`h-auto w-full ${showCaptions ? 'max-h-[162px]' : 'max-h-[195px]'}`}
          role="img"
          aria-label="Treasury 24-month cash trajectory chart"
        >
          <defs>
            <linearGradient id="showcaseAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.01" />
            </linearGradient>
            <clipPath id="showcase-treasury-reveal">
              <rect x={0} y={0} width={cursorX + 4} height={chartData.h} />
            </clipPath>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((fracLine) => {
            const y = chartData.padT + chartData.plotH * (1 - fracLine);
            return (
              <line
                key={fracLine}
                x1={chartData.padL}
                y1={y}
                x2={chartData.w - chartData.padR}
                y2={y}
                stroke="#1E293B"
                strokeWidth="1"
              />
            );
          })}

          {/* Glowing Emerald Area Under Curve */}
          <path
            d={chartData.meridianAreaPath}
            fill="url(#showcaseAreaFill)"
            clipPath="url(#showcase-treasury-reveal)"
          />

          {/* Baseline Checking Dashed Curve */}
          <path
            d={chartData.bankPath}
            fill="none"
            stroke="#64748B"
            strokeWidth="2"
            strokeDasharray="5 5"
            clipPath="url(#showcase-treasury-reveal)"
          />

          {/* Meridian Monotone Spline */}
          <path
            d={chartData.meridianPath}
            fill="none"
            stroke="#34D399"
            strokeWidth="3.2"
            strokeLinecap="round"
            clipPath="url(#showcase-treasury-reveal)"
          />

          {/* Active Live Vertical Scanline + Glowing Tip Node */}
          <line
            x1={cursorX}
            y1={chartData.padT}
            x2={cursorX}
            y2={chartData.baselineY}
            stroke="#34D399"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.7"
          />
          <circle cx={cursorX} cy={cursorY} r="9" fill="#34D399" opacity="0.24" />
          <circle cx={cursorX} cy={cursorY} r="4.5" fill="#F8FAFC" stroke="#34D399" strokeWidth="2.2" />

          {/* Dynamic Floating Month Callout */}
          <g transform={`translate(${Math.min(chartData.w - 110, Math.max(chartData.padL, cursorX - 42))}, ${Math.max(4, cursorY - 26)})`}>
            <rect x="0" y="0" width="96" height="20" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1" />
            <text x="48" y="13.5" textAnchor="middle" className="fill-[#F8FAFC] font-mono text-[10px] font-bold">
              M{liveMonth} · +${Math.round(animatedYield / 1000)}K
            </text>
          </g>

          {/* X-Axis Labels */}
          {[0, 6, 12, 18, 24].map((m) => (
            <text
              key={m}
              x={chartData.padL + (m / 24) * chartData.plotW}
              y={chartData.h - 6}
              textAnchor="middle"
              className="fill-[#64748B] font-mono text-[10px]"
            >
              M{m}
            </text>
          ))}
        </svg>
      </div>

      {/* Statutory footnote */}
      <p className="relative z-10 font-ledger text-[9px] text-[#64748B]">
        {isId
          ? 'Imbal hasil indikatif per 30 Nov 2026 (variabel, bukan deposito bank berjaminan FDIC/SDIC/LPS).'
          : 'Indicative net yield as of Nov 30, 2026 (variable securities, not FDIC/SDIC/LPS-insured deposits).'}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 04 — PHYSICAL 3D TITANIUM CARD & 5-RULE AUTHORIZATION ENGINE         */
/* -------------------------------------------------------------------------- */
function Scene04CorporateCard({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';

  const rules = ['R1 Freeze', 'R2 Currency', 'R3 MCC', 'R4 Single', 'R5 Monthly'];
  const activeRuleIdx = Math.min(rules.length - 1, Math.floor(progress * 8));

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

  // Smooth continuous 3D metallic card orbit + moving specular light sweep
  const tiltY = Math.sin(progress * Math.PI * 2) * 17;
  const tiltX = Math.cos(progress * Math.PI * 2) * 7;
  const sheenX = -65 + progress * 230;
  const shadowShiftX = -tiltY * 1.1;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      <BroadcastBackdrop accent="cobalt" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#60A5FA] sm:text-[11px]">
            {isId ? '04 // KARTU KORPORAT TITANIUM · 5 ATURAN OTORISASI' : '04 // TITANIUM CORPORATE CARDS · 5-RULE ENGINE'}
          </p>
          <h2
            className={`mt-0.5 font-display font-bold tracking-[-0.025em] text-[#F8FAFC] ${
              isVertical ? 'text-[18px]' : 'text-[22px] sm:text-[28px]'
            }`}
          >
            {isId ? 'Kendali Kebijakan Sebelum Transaksi Terjadi.' : 'Enforce Spend Policy Before the Swipe Clears.'}
          </h2>
        </div>
        <span className="font-ledger text-[11px] text-[#94A3B8]">PCI DSS v4.0.1 · 0 bps Native</span>
      </div>

      {/* Main Split Stage */}
      <div
        className={`relative z-10 my-auto grid gap-5 py-2 ${
          isVertical ? 'grid-cols-1' : 'grid-cols-12 items-center'
        }`}
      >
        {/* Left: Physical 3D Brushed-Titanium Card with EMV Chip & Specular Glint */}
        <div
          className={`flex flex-col items-center justify-center ${isVertical ? '' : 'col-span-5'}`}
          style={{ perspective: '1100px' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className={`w-full ${isVertical ? 'max-w-[290px]' : 'max-w-[355px]'}`}
          >
            <div
              className="relative aspect-[1.586/1] w-full overflow-hidden rounded-[14px] border border-white/25 p-5"
              style={{
                background:
                  'linear-gradient(135deg, #273244 0%, #111827 38%, #1F2937 64%, #0B0F17 100%)',
                transform: `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`,
                transformStyle: 'preserve-3d',
                boxShadow: `${shadowShiftX.toFixed(1)}px 22px 45px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.28)`,
                transition: 'transform 80ms linear',
              }}
            >
              {/* Brushed titanium horizontal micro-texture */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)',
                }}
              />

              {/* Dual-layer sweeping specular metallic glint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-[55%] -skew-x-18 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                style={{ transform: `translateX(${sheenX.toFixed(1)}%)` }}
              />

              <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-[13px] font-bold tracking-tight text-[#F8FAFC]">
                      Meridian Treasury
                    </p>
                    <p className="mt-0.5 font-ledger text-[9px] tracking-widest text-[#94A3B8]">
                      ANODIZED TITANIUM · LOCKED_USD
                    </p>
                  </div>
                  <Wifi className="h-4 w-4 rotate-90 text-[#94A3B8]" aria-hidden="true" />
                </div>

                {/* Realistic Metallic EMV Smart Chip + Card Number */}
                <div className="flex items-center gap-3.5">
                  <svg viewBox="0 0 42 32" className="h-7 w-9 shrink-0" aria-hidden="true">
                    <defs>
                      <linearGradient id="emvChipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FDE68A" />
                        <stop offset="50%" stopColor="#D97706" />
                        <stop offset="100%" stopColor="#FEF3C7" />
                      </linearGradient>
                    </defs>
                    <rect x="1" y="1" width="40" height="30" rx="5" fill="url(#emvChipGrad)" stroke="#92400E" strokeWidth="1" />
                    <path d="M 1 11 H 15 M 1 21 H 15 M 27 11 H 41 M 27 21 H 41 M 15 1 V 31 M 27 1 V 31" stroke="#78350F" strokeWidth="0.9" fill="none" />
                  </svg>
                  <p className="font-ledger text-[15px] tracking-[0.16em] text-[#F8FAFC] sm:text-[17px]">
                    4892 •••• •••• 7419
                  </p>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-ledger text-[8px] uppercase tracking-wider text-[#94A3B8]">Cardholder</p>
                    <p className="font-ledger text-[10px] font-semibold text-[#F8FAFC]">
                      CLOUD INFRASTRUCTURE OPS
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-ledger text-[8px] uppercase tracking-wider text-[#94A3B8]">Monthly Cap</p>
                    <p className="font-ledger text-[12px] font-bold text-[#34D399]">$25,000</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Animated 5-Rule Pipeline Stepper */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 font-ledger text-[9px]">
            {rules.map((rule, idx) => (
              <span
                key={rule}
                className={`rounded-[4px] border px-2 py-0.5 transition-colors ${
                  idx <= activeRuleIdx
                    ? 'border-[#60A5FA]/50 bg-[#1D4ED8]/25 text-[#F8FAFC]'
                    : 'border-white/10 bg-white/[0.03] text-[#64748B]'
                }`}
              >
                {rule}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Real-Time Authorization Feed */}
        <div className={`space-y-2.5 ${isVertical ? '' : 'col-span-7'}`}>
          {swipes.map((s) => {
            const visible = progress >= s.threshold;
            return (
              <motion.div
                key={s.merchant}
                initial={{ opacity: 0, x: 26 }}
                animate={visible ? { opacity: 1, x: 0 } : { opacity: 0.16, x: 10 }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className={`rounded-[8px] border p-3.5 ${
                  visible
                    ? s.approved
                      ? 'border-[#34D399]/45 bg-[#064E3B]/25'
                      : 'border-[#FB923C]/40 bg-[#7C2D12]/25'
                    : 'border-white/10 bg-[#0D131E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {s.approved ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
                    )}
                    <span className="text-[13px] font-semibold text-[#F8FAFC]">{s.merchant}</span>
                  </div>
                  <span className="font-ledger text-[12px] font-bold text-[#F8FAFC]">{s.amount}</span>
                </div>
                <p
                  className={`mt-1 font-ledger text-[10px] font-semibold ${
                    s.approved ? 'text-[#34D399]' : 'text-[#FB923C]'
                  }`}
                >
                  {s.code}
                </p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">{s.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer Strip */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2 font-ledger text-[10px] text-[#94A3B8]">
        <span>{isId ? '10 kartu virtual (Growth) · Tanpa batas (Scale)' : '10 virtual cards (Growth) · Unlimited (Scale)'}</span>
        <span className="text-[#34D399]">Auto-FX Fallback: 35 bps</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 05 — MULTI-ENTITY GLOBAL NETWORK TOPOLOGY & FX SHOCK CONSOLE         */
/* -------------------------------------------------------------------------- */
function Scene05MultiEntity({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';

  const inShockPhase = progress >= 0.30;
  const shockT = inShockPhase ? easeOutCubic(Math.min(1, (progress - 0.30) / 0.54)) : 0;
  const shockPct = Math.round(shockT * 10);
  const reportingBase = inShockPhase ? 'IDR' : 'USD';

  const stress = useMemo(
    () => computeMultiEntityStress(['sg_hq', 'id_ops', 'us_del'], reportingBase, 'IDR', shockPct),
    [reportingBase, shockPct]
  );

  const currencies = ['USD', 'SGD', 'EUR', 'IDR'] as const;
  const arcPulse1 = (progress * 2.1) % 1;
  const arcPulse2 = (progress * 2.1 + 0.5) % 1;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      <BroadcastBackdrop accent="dual" />

      {/* Top Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <p className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#34D399] sm:text-[11px]">
            {isId ? '05 // KONSOLIDASI MULTI-ENTITAS & STRES KURS' : '05 // MULTI-ENTITY LIQUIDITY & FX SHOCK'}
          </p>
          <h2
            className={`mt-0.5 font-display font-bold tracking-[-0.025em] text-[#F8FAFC] ${
              isVertical ? 'text-[17px] leading-snug' : 'text-[22px] sm:text-[28px]'
            }`}
          >
            {isId ? 'SG, Indonesia & AS — Satu Konsolidasi Real-Time.' : 'SG, Indonesia & US — Consolidated in Real Time.'}
          </h2>
        </div>

        <div className="flex items-center gap-1 font-ledger text-[10px]">
          <span
            className={`rounded-[4px] px-2 py-1 ${
              reportingBase === 'USD' ? 'bg-[#1D4ED8] text-[#FFFFFF]' : 'bg-[#111622] text-[#94A3B8]'
            }`}
          >
            USD
          </span>
          <span
            className={`rounded-[4px] px-2 py-1 ${
              reportingBase === 'IDR' ? 'bg-[#1D4ED8] text-[#FFFFFF]' : 'bg-[#111622] text-[#94A3B8]'
            }`}
          >
            IDR
          </span>
        </div>
      </div>

      {/* Animated Institutional Network Corridor SVG (US <-> SG <-> ID) */}
      <div className="relative z-10 mt-2 rounded-[8px] border border-white/10 bg-[#0D131F]/80 px-3 py-2">
        <svg viewBox="0 0 600 58" className="h-11 w-full" aria-hidden="true">
          {/* Connecting Liquidity Arcs */}
          <path d="M 75 34 Q 190 4 300 30" fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.7" />
          <path d="M 300 30 Q 410 4 525 34" fill="none" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.85" />

          {/* Moving Liquidity Flow Particles */}
          <circle
            cx={75 + arcPulse1 * 225}
            cy={34 - Math.sin(arcPulse1 * Math.PI) * 18}
            r="3.2"
            fill="#60A5FA"
          />
          <circle
            cx={300 + arcPulse2 * 225}
            cy={30 - Math.sin(arcPulse2 * Math.PI) * 16}
            r="3.2"
            fill="#34D399"
          />

          {/* Hub 1: US Delaware */}
          <circle cx="75" cy="34" r="5" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.5" />
          <text x="75" y="52" textAnchor="middle" className="fill-[#CBD5E1] font-mono text-[10px]">
            US DELAWARE
          </text>

          {/* Hub 2: Singapore HQ */}
          <circle cx="300" cy="30" r="6" fill="#047857" stroke="#34D399" strokeWidth="1.8" />
          <text x="300" y="52" textAnchor="middle" className="fill-[#34D399] font-mono text-[10px] font-bold">
            SINGAPORE HQ
          </text>

          {/* Hub 3: Jakarta Ops */}
          <circle cx="525" cy="34" r="5" fill="#047857" stroke="#6EE7B7" strokeWidth="1.5" />
          <text x="525" y="52" textAnchor="middle" className="fill-[#CBD5E1] font-mono text-[10px]">
            JAKARTA OPS
          </text>
        </svg>
      </div>

      {/* Main Telemetry Grid */}
      <div className={`relative z-10 my-auto ${isVertical ? 'space-y-2 py-1.5' : 'space-y-3 py-2'}`}>
        <div className={`grid ${isVertical ? 'grid-cols-1 gap-2' : 'grid-cols-2 gap-3.5'}`}>
          <div className={`rounded-[8px] border border-white/12 bg-[#0E1522]/90 ${isVertical ? 'p-2.5' : 'p-4'}`}>
            <p className="text-[10px] text-[#94A3B8]">
              {isId ? `TOTAL LIKUIDITAS GRUP (${reportingBase})` : `CONSOLIDATED LIQUIDITY (${reportingBase})`}
            </p>
            <p
              className={`mt-1 font-ledger font-bold tracking-tight text-[#F8FAFC] ${
                isVertical ? 'text-[18px]' : 'text-[24px] sm:text-[26px]'
              }`}
            >
              {formatExposureAmount(stress.shockedTotalBase, reportingBase)}
            </p>
            <p className="mt-0.5 font-ledger text-[10px] text-[#64748B]">
              {isId ? 'Basis spot:' : 'Spot:'} {formatExposureAmount(stress.unshockedTotalBase, reportingBase)}
            </p>
          </div>

          <div className={`rounded-[8px] border border-white/12 bg-[#0E1522]/90 ${isVertical ? 'p-2.5' : 'p-4'}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] text-[#94A3B8]">
                {isId ? 'SIMULASI STRES USD/IDR' : 'UNREALIZED FX P&L'}
              </p>
              <span className="shrink-0 font-ledger text-[11px] font-bold text-[#34D399]">
                USD/IDR +{shockPct}%
              </span>
            </div>
            <p
              className={`mt-1 font-ledger font-bold tracking-tight ${
                isVertical ? 'text-[18px]' : 'text-[24px] sm:text-[26px]'
              } ${shockPct === 0 ? 'text-[#CBD5E1]' : 'text-[#7DD3FC]'}`}
            >
              {shockPct === 0
                ? '— $0.00'
                : `▲ +${formatExposureAmount(stress.unrealizedFxPnlBase, reportingBase)}`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#34D399]"
                style={{ width: `${50 + shockT * 50}%` }}
              />
            </div>
          </div>
        </div>

        {/* Currency Exposure Distribution */}
        <div
          className={`grid rounded-[8px] border border-white/12 bg-[#0E1522]/90 ${
            isVertical ? 'grid-cols-1 gap-1.5 p-2.5' : 'grid-cols-2 gap-3 p-3.5'
          }`}
        >
          {currencies.map((ccy) => {
            const entry = stress.byCurrencyBase[ccy];
            const share =
              stress.shockedTotalBase > 0
                ? Math.round((entry.shocked / stress.shockedTotalBase) * 1000) / 10
                : 0;
            return (
              <div key={ccy} className="space-y-1">
                <div className="flex items-center justify-between gap-2 font-ledger text-[10px] sm:text-[11px]">
                  <span className="shrink-0 font-semibold text-[#F8FAFC]">
                    {ccy} <span className="font-normal text-[#94A3B8]">({share.toFixed(1)}%)</span>
                  </span>
                  <span className="truncate text-[#CBD5E1]">
                    {formatExposureAmount(entry.shocked, reportingBase)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-white/10">
                  <div
                    className="h-full rounded-[2px] bg-[#34D399]"
                    style={{ width: `${Math.min(100, share)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 pt-2 font-ledger text-[10px] text-[#94A3B8]">
        <span className="truncate">{isId ? 'Rekonsiliasi bank-of-record multi-entitas' : 'Direct multi-entity bank-of-record ledger'}</span>
        <span className="shrink-0 text-[#7DD3FC]">
          {shockPct > 0 ? `+${stress.pnlPercent.toFixed(2)}% vs. spot` : 'Spot 18,390 IDR'}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 06 — CRYPTOGRAPHIC KYB LASER SCAN & RING-FENCED CUSTODY VAULT        */
/* -------------------------------------------------------------------------- */
function Scene06KybCustody({
  locale,
  progress,
  isVertical,
  showCaptions,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
}) {
  const isId = locale === 'id';
  const idDocs = [
    'Nomor Induk Berusaha (NIB — OSS RBA)',
    'Akta Pendirian & Akta Perubahan Terakhir',
    'SK Pengesahan Kemenkumham (AHU)',
    'NPWP Badan (16-Digit / Coretax Matched)',
    'KTP/Paspor Direksi & Pemilik Manfaat (>25%)',
  ];

  // Sweeping emerald verification laser line (0% -> 100%)
  const scanPct = Math.min(100, easeInOutQuart(Math.min(1, progress / 0.82)) * 100);
  const checkedCount = Math.min(idDocs.length, Math.floor((scanPct / 100) * (idDocs.length + 0.5)));

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      <BroadcastBackdrop accent="cobalt" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#60A5FA] sm:text-[11px]">
            {isId ? '06 // KESIAPAN KYB 2 MENIT & KUSTODI TERPISAH' : '06 // 2-MINUTE KYB ENGINE & RING-FENCED CUSTODY'}
          </p>
          <h2
            className={`mt-0.5 font-display font-bold tracking-[-0.025em] text-[#F8FAFC] ${
              isVertical ? 'text-[18px]' : 'text-[22px] sm:text-[28px]'
            }`}
          >
            {isId ? 'Verifikasi KYB Instan & Kustodi Legal Terpisah.' : 'Deterministic KYB Readiness & Ring-Fenced Custody.'}
          </h2>
        </div>
        <span className="font-ledger text-[11px] font-bold text-[#34D399]">ID: TRZ-2026-QMD6</span>
      </div>

      {/* Split Compliance Vault Stage */}
      <div
        className={`relative z-10 my-auto grid gap-4 py-2 ${
          isVertical ? 'grid-cols-1' : 'grid-cols-12 items-stretch'
        }`}
      >
        {/* Left: Active Laser-Scanned KYB Dossier */}
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-[10px] border border-white/12 bg-[#0D131F]/90 p-4 ${
            isVertical ? '' : 'col-span-7'
          }`}
        >
          {/* Moving Cryptographic Emerald Verification Laser */}
          {scanPct < 99 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 z-20 h-[2px] bg-[#34D399]"
              style={{
                top: `${scanPct}%`,
                boxShadow: '0 0 14px 3px rgba(52,211,153,0.65)',
              }}
            />
          )}

          <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
            <div>
              <p className="font-ledger text-[9px] font-semibold tracking-wider text-[#34D399]">
                KYB READINESS DOSSIER · VERIFIED
              </p>
              <p className="mt-0.5 font-display text-[15px] font-bold text-[#F8FAFC]">
                PT Nusantara Global Trade
              </p>
            </div>
            <div className="rounded-[6px] border border-[#34D399]/35 bg-[#064E3B]/35 px-2.5 py-1 text-right">
              <p className="font-ledger text-[9px] text-[#6EE7B7]">TIER</p>
              <p className="font-ledger text-[11px] font-bold text-[#F8FAFC]">Scale ($79/mo)</p>
            </div>
          </div>

          <ul className="mt-2.5 space-y-2">
            {idDocs.map((doc, idx) => {
              const done = idx < checkedCount;
              return (
                <li
                  key={doc}
                  className={`flex items-center justify-between gap-2 rounded-[5px] border px-2.5 py-1.5 text-[11px] transition-colors duration-200 ${
                    done
                      ? 'border-[#34D399]/30 bg-[#064E3B]/20 text-[#F8FAFC]'
                      : 'border-white/5 bg-white/[0.02] text-[#64748B]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#34D399]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#475569]" aria-hidden="true" />
                    )}
                    <span className="truncate">{doc}</span>
                  </div>
                  <span
                    className={`shrink-0 font-ledger text-[9px] font-semibold ${
                      done ? 'text-[#34D399]' : 'text-[#475569]'
                    }`}
                  >
                    {done ? 'VERIFIED' : 'PENDING'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: FIDO2 Hardware Key + 3-Jurisdiction Ring-Fenced Custody */}
        <div className={`flex flex-col justify-between gap-3 ${isVertical ? '' : 'col-span-5'}`}>
          <div className={`relative overflow-hidden rounded-[10px] border border-white/15 ${isVertical ? 'h-[86px]' : 'h-[118px]'}`}>
            <img
              src="/assets/aistudio/USB-C_hardware_security_key_on_c9681d0d_841d9e5d.jpg"
              alt="FIDO2 hardware security key for wire authorization"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/35 to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[#F8FAFC]">
              <span className="font-ledger text-[10px] font-semibold">FIDO2 / WebAuthn Hardware Key</span>
              <ShieldCheck className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
            </div>
          </div>

          <div className="space-y-2 rounded-[10px] border border-white/12 bg-[#0D131F]/90 p-3.5 text-[11px]">
            <div className="flex items-center gap-2 text-[#F8FAFC]">
              <Landmark className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
              <span className="font-semibold">US FDIC Sweep</span>
              <span className="ml-auto font-ledger text-[10px] text-[#34D399]">Up to $5M</span>
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-[#F8FAFC]">
              <Globe className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
              <span className="font-semibold">SG MAS PSA s.23</span>
              <span className="ml-auto font-ledger text-[10px] text-[#94A3B8]">Tier-1 Trust</span>
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-[#F8FAFC]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
              <span className="font-semibold">ID BI PJP & OJK</span>
              <span className="ml-auto font-ledger text-[10px] text-[#94A3B8]">UU PDP 27/2022</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-ledger text-[10px] text-[#94A3B8]">
        <span>SOC 2 Type II · PCI DSS v4.0.1 · ISO/IEC 27001:2022</span>
        <span>Accurate Online · Mekari Jurnal · Xero · NetSuite</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SCENE 07 — EDITORIAL COMMERCIAL CLOSING FINALE                             */
/* -------------------------------------------------------------------------- */
function Scene07ClosingFinale({
  locale,
  progress,
  isVertical,
  showCaptions,
  onReplay,
}: {
  locale: Locale;
  progress: number;
  isVertical: boolean;
  showCaptions: boolean;
  onReplay: () => void;
}) {
  const isId = locale === 'id';
  const { openSandbox } = useTreasurySession();
  const cameraScale = 1.02 + progress * 0.07;

  const proofs = [
    {
      metric: '+$189.4K',
      label: isId ? 'Imbal Hasil 24 Bln · Cloud SaaS' : '24-Mo Incremental Yield · SaaS',
      person: 'Kenji Takahashi',
      img: '/assets/aistudio/Executive_posing_for_corporate_p__0100ab26_64217cb3.jpg',
    },
    {
      metric: '$68.4K/yr',
      label: isId ? 'Hemat FX Ekspor ID–EU' : 'Reclaimed FX · ID–EU Exporter',
      person: 'Hendra Wijaya',
      img: '/assets/aistudio/Finance_director_posing_for_port__10eb151d_834e12cb.jpg',
    },
    {
      metric: '4.5 Days',
      label: isId ? 'Tutup Buku Lebih Cepat' : 'Faster Month-End ERP Close',
      person: 'Marcus Tan',
      img: '/assets/aistudio/Man_posing_for_portrait_photograph_50406509_0f355b96.jpg',
    },
  ];

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07090D] text-[#F8FAFC] ${
        isVertical ? 'p-4' : 'px-8 py-6'
      } ${showCaptions ? 'pb-14' : ''}`}
    >
      {/* Slow-zoom Architectural Glass Atrium Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-24"
        style={{
          transform: `scale(${cameraScale.toFixed(4)})`,
          transition: 'transform 120ms linear',
        }}
      >
        <img
          src="/assets/aistudio/Modern_architectural_atrium_dayl__d95f65bd_34da43fc.jpg"
          alt="Institutional headquarters atrium"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/86 to-[#07090D]/55" />
      </div>

      <BroadcastBackdrop accent="dual" />

      {/* Top Signature */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="font-ledger text-[10px] font-semibold tracking-[0.12em] text-[#34D399]">
          07 // ENGLISH · BAHASA INDONESIA · 10 LIVE ROUTES
        </span>
        <span className="font-ledger text-[10px] text-[#94A3B8]">MERIDIAN TREASURY</span>
      </div>

      {/* Center Editorial Brand Lockup & Executive Proof Strip */}
      <div className={`relative z-10 my-auto ${isVertical ? 'space-y-4 py-2' : 'space-y-5 py-3'}`}>
        <div className="max-w-3xl">
          <motion.h2
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className={`font-display font-bold leading-[1.06] tracking-[-0.03em] text-[#F8FAFC] text-balance ${
              isVertical ? 'text-[24px]' : 'text-[30px] sm:text-[42px]'
            }`}
          >
            {isId
              ? 'Satu Buku Besar Institusional untuk CFO Modern.'
              : 'One Institutional Ledger for Modern Finance Leaders.'}
          </motion.h2>
          <div className="mt-3 h-[2px] w-full max-w-[220px] overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#34D399] to-[#60A5FA]"
              style={{ width: `${Math.min(100, easeOutCubic(progress / 0.5) * 100)}%` }}
            />
          </div>
        </div>

        {/* 3 Executive Proof Cards */}
        <div className={`grid gap-2.5 ${isVertical ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {proofs.map((item, idx) => (
            <motion.div
              key={item.person}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: progress > 0.08 + idx * 0.08 ? 1 : 0, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="flex items-center gap-3 rounded-[8px] border border-white/12 bg-[#0D131F]/90 p-3 backdrop-blur-md"
            >
              <img
                src={item.img}
                alt={item.person}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-[6px] object-cover"
              />
              <div className="min-w-0">
                <p className="font-ledger text-[15px] font-bold text-[#34D399]">{item.metric}</p>
                <p className="truncate text-[11px] text-[#CBD5E1]">{item.label}</p>
                <p className="truncate text-[10px] text-[#94A3B8]">{item.person}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Finale CTA Bar */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            href={`/${locale}/onboarding`}
            className="inline-flex h-[38px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[12px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
          >
            <span>{isId ? 'Mulai Aplikasi KYB' : 'Start KYB Application'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => openSandbox('fx')}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-white/20 bg-white/5 px-3.5 text-[12px] font-semibold text-[#F8FAFC] transition-colors hover:bg-white/10 whitespace-nowrap"
          >
            {isId ? 'Buka Live Sandbox' : 'Open Live Sandbox'}
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-[6px] border border-white/15 bg-transparent px-3 text-[12px] font-medium text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-[#FFFFFF] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isId ? 'Putar Ulang' : 'Replay Reel'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Closing Signature */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2 font-ledger text-[10px] text-[#94A3B8]">
        <span>meridiantreasury.example</span>
        <span className="text-[#34D399]">SINGAPORE · JAKARTA · DELAWARE</span>
      </div>
    </div>
  );
}
