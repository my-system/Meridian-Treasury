// lib/showcase/storyboard.ts — Pure Deterministic Motion Graphic Storyboard & VO-Synced Cue Engine

import { Locale } from '@/lib/i18n/dictionaries';

export type ShowcaseSceneId =
  | 'opening'
  | 'fx-engine'
  | 'treasury-curve'
  | 'corporate-card'
  | 'multi-entity'
  | 'kyb-custody'
  | 'closing-finale';

export type AspectPreset = '16:9' | '9:16';

export const DEFAULT_VO_AUDIO_PATH =
  '/assets/aistudio/Generated_Audio_December_01__2026_-_3_56PM_7fca348e.wav';

export const DEFAULT_VO_DURATION_MS = 38_090;

export interface StoryboardScene {
  readonly id: ShowcaseSceneId;
  readonly index: number;
  readonly durationMs: number;
  readonly theme: 'dark' | 'light';
  readonly accentHex: string;
  readonly chapterCode: string;
  readonly hasBuiltInVo: boolean;
  readonly label: Record<Locale, string>;
  readonly headline: Record<Locale, string>;
  readonly subline: Record<Locale, string>;
  readonly voScript: Record<Locale, string>;
  readonly voDirection: Record<Locale, string>;
  readonly routeHref: string;
}

/**
 * Scene boundaries calibrated directly to the waveform silence gaps of the
 * embedded studio Indonesian Voice-Over recording (38.09s across Scenes 01–05),
 * followed by instrumental outro scenes 06–07 (total 48.4s).
 *
 * Measured waveform cuts:
 *  - Scene 01: 00:00.0 – 00:06.1 (6,100ms) -> 0.9s silence pause at 5.6s–6.5s
 *  - Scene 02: 00:06.1 – 00:13.2 (7,100ms) -> 0.9s silence pause at 12.7s–13.6s
 *  - Scene 03: 00:13.2 – 00:20.8 (7,600ms) -> 0.9s silence pause at 20.3s–21.2s
 *  - Scene 04: 00:20.8 – 00:29.0 (8,200ms) -> 0.9s silence pause at 28.5s–29.4s
 *  - Scene 05: 00:29.0 – 00:38.2 (9,200ms) -> VO finishes cleanly at 38.09s
 *  - Scene 06: 00:38.2 – 00:43.2 (5,000ms) -> Ambient visual chapter (KYB & Custody)
 *  - Scene 07: 00:43.2 – 00:48.4 (5,200ms) -> Closing editorial brand lockup
 */
export const STORYBOARD_SCENES: readonly StoryboardScene[] = [
  {
    id: 'opening',
    index: 0,
    durationMs: 6100,
    theme: 'dark',
    accentHex: '#34D399',
    chapterCode: '01',
    hasBuiltInVo: true,
    label: {
      en: 'Brand & Vision',
      id: 'Identitas & Visi',
    },
    headline: {
      en: 'Multi-Currency Treasury. Zero Hidden Spreads.',
      id: 'Treasuri Multi-Mata Uang. Tanpa Spread Tersembunyi.',
    },
    subline: {
      en: '7 core currencies · 120+ local rails · One multi-entity ledger',
      id: '7 mata uang utama · 120+ jalur lokal · Satu buku besar multi-entitas',
    },
    voScript: {
      en: "Global businesses shouldn't lose margin to hidden bank spreads. Meet Meridian Treasury.",
      id: 'Bisnis global tidak seharusnya kehilangan margin karena spread bank yang tersembunyi. Inilah Meridian Treasury.',
    },
    voDirection: {
      en: 'Synced with studio VO · 00:00.0 – 00:06.1',
      id: 'Tersinkronisasi dengan audio VO · 00:00.0 – 00:06.1',
    },
    routeHref: '',
  },
  {
    id: 'fx-engine',
    index: 1,
    durationMs: 7100,
    theme: 'dark',
    accentHex: '#3B82F6',
    chapterCode: '02',
    hasBuiltInVo: true,
    label: {
      en: 'Interbank FX Engine',
      id: 'Mesin FX Antarbank',
    },
    headline: {
      en: 'Save $17,206.56/yr on $50K Monthly USD → IDR',
      id: 'Hemat $17,206.56/thn untuk Transfer $50K/bln USD → IDR',
    },
    subline: {
      en: 'BigInt 10¹² fixed-point pricing · 45 bps vs. 320 bps commercial bank spread',
      id: 'Kalkulasi presisi BigInt 10¹² · 45 bps vs. 320 bps spread bank komersial',
    },
    voScript: {
      en: 'Transparent interbank FX with zero hidden markup—saving over seventeen thousand dollars a year on monthly USD to Rupiah wires.',
      id: 'Kurs antarbank transparan tanpa biaya tersembunyi—hemat lebih dari tujuh belas ribu dolar setahun untuk transfer rutin ke Rupiah.',
    },
    voDirection: {
      en: 'Synced with studio VO · 00:06.1 – 00:13.2',
      id: 'Tersinkronisasi dengan audio VO · 00:06.1 – 00:13.2',
    },
    routeHref: '/fx-payments',
  },
  {
    id: 'treasury-curve',
    index: 2,
    durationMs: 7600,
    theme: 'dark',
    accentHex: '#34D399',
    chapterCode: '03',
    hasBuiltInVo: true,
    label: {
      en: 'Treasury Yield & Runway',
      id: 'Yield Treasuri & Runway',
    },
    headline: {
      en: '+$204,252 Incremental Cash & +37 Runway Days',
      id: '+$204,252 Kas Tambahan & +37 Hari Ekstra Runway',
    },
    subline: {
      en: 'Sovereign-backed USD/SGD/EUR money market funds (70/20/10) with T+0 liquidity',
      id: 'Reksa dana pasar uang obligasi negara USD/SGD/EUR (70/20/10) dengan likuiditas T+0',
    },
    voScript: {
      en: 'Put idle reserves to work in sovereign money market funds—adding over two hundred thousand dollars and thirty-seven days of runway.',
      id: 'Optimalkan kas menganggur di pasar uang obligasi negara—hasilkan lebih dari dua ratus ribu dolar dan tiga puluh tujuh hari runway.',
    },
    voDirection: {
      en: 'Synced with studio VO · 00:13.2 – 00:20.8',
      id: 'Tersinkronisasi dengan audio VO · 00:13.2 – 00:20.8',
    },
    routeHref: '/treasury',
  },
  {
    id: 'corporate-card',
    index: 3,
    durationMs: 8200,
    theme: 'dark',
    accentHex: '#60A5FA',
    chapterCode: '04',
    hasBuiltInVo: true,
    label: {
      en: '3D Titanium Card Policy',
      id: 'Kartu Titanium & Kebijakan',
    },
    headline: {
      en: '5-Rule Authorization Under 35ms. 0 bps Native Spend.',
      id: 'Otorisasi 5 Aturan < 35ms. 0 bps Belanja Dompet Asli.',
    },
    subline: {
      en: 'Enforce currency locks, MCC whitelists, and monthly spend caps before swipe',
      id: 'Terapkan kunci mata uang, daftar putih MCC, dan batas bulanan secara instan',
    },
    voScript: {
      en: 'Programmable titanium cards enforce five spend rules under thirty-five milliseconds—with zero FX markup from native currency wallets.',
      id: 'Kartu korporat titanium menerapkan lima aturan belanja di bawah tiga puluh lima milidetik—nol biaya FX dari dompet mata uang asli.',
    },
    voDirection: {
      en: 'Synced with studio VO · 00:20.8 – 00:29.0',
      id: 'Tersinkronisasi dengan audio VO · 00:20.8 – 00:29.0',
    },
    routeHref: '/products/corporate-cards',
  },
  {
    id: 'multi-entity',
    index: 4,
    durationMs: 9200,
    theme: 'dark',
    accentHex: '#34D399',
    chapterCode: '05',
    hasBuiltInVo: true,
    label: {
      en: 'Multi-Entity FX Shock',
      id: 'Stres Kurs Multi-Entitas',
    },
    headline: {
      en: 'Consolidate SG, ID & US Liquidity in Real Time',
      id: 'Konsolidasi Likuiditas SG, ID & AS Secara Real-Time',
    },
    subline: {
      en: 'Switch reporting currencies and stress-test ±10% FX shocks instantaneously',
      id: 'Ubah mata uang pelaporan dan simulasi guncangan kurs ±10% tanpa spreadsheet',
    },
    voScript: {
      en: 'Consolidate Singapore, Indonesia, and US liquidity in real time—with instant plus-or-minus ten percent FX shock stress testing.',
      id: 'Konsolidasikan likuiditas entitas Singapura, Indonesia, dan Amerika secara real-time—lengkap dengan simulasi stres kurs plus minus sepuluh persen.',
    },
    voDirection: {
      en: 'Synced with studio VO · 00:29.0 – 00:38.2',
      id: 'Tersinkronisasi dengan audio VO · 00:29.0 – 00:38.2',
    },
    routeHref: '',
  },
  {
    id: 'kyb-custody',
    index: 5,
    durationMs: 5000,
    theme: 'dark',
    accentHex: '#60A5FA',
    chapterCode: '06',
    hasBuiltInVo: false,
    label: {
      en: 'KYB & Legal Custody',
      id: 'KYB & Kustodi Legal',
    },
    headline: {
      en: '2-Minute KYB Readiness & Ring-Fenced Custody',
      id: 'Kesiapan KYB 2 Menit & Pemisahan Aset Legal',
    },
    subline: {
      en: 'Deterministic dossier ID · US FDIC sweep · MAS PSA s.23 · BI PJP & OJK',
      id: 'ID berkas deterministik · FDIC AS · MAS PSA s.23 · BI PJP & OJK Kustodian',
    },
    voScript: {
      en: 'Two-minute KYB readiness, FIDO2 hardware sign-off, and legally ring-fenced custody across the US, Singapore, and Indonesia.',
      id: 'Verifikasi KYB dua menit, otorisasi kunci perangkat keras FIDO2, serta kustodi terpisah di Amerika, Singapura, dan Indonesia.',
    },
    voDirection: {
      en: 'Ambient outro chapter (optional VO continuation)',
      id: 'Bab penutup visual + SFX (opsional: rekam lanjutan VO untuk adegan ini)',
    },
    routeHref: '/onboarding',
  },
  {
    id: 'closing-finale',
    index: 6,
    durationMs: 5200,
    theme: 'dark',
    accentHex: '#34D399',
    chapterCode: '07',
    hasBuiltInVo: false,
    label: {
      en: 'Bilingual Platform Finale',
      id: 'Penutup Platform Dwibahasa',
    },
    headline: {
      en: 'Meridian Treasury — Built for Modern Finance Leaders.',
      id: 'Meridian Treasury — Dirancang untuk CFO & Tim Keuangan Modern.',
    },
    subline: {
      en: 'Full EN / ID Experience · 10 Live Routes · 5 Interactive Financial Engines',
      id: 'Pengalaman EN / ID Penuh · 10 Halaman Aktif · 5 Mesin Finansial Interaktif',
    },
    voScript: {
      en: 'One institutional ledger. Built for modern CFOs and global finance teams. Meridian Treasury.',
      id: 'Satu buku besar institusional. Dirancang untuk CFO dan tim keuangan modern. Meridian Treasury.',
    },
    voDirection: {
      en: 'Brand lockup finale (optional VO continuation)',
      id: 'Penutup merek (opsional: rekam lanjutan VO untuk adegan ini)',
    },
    routeHref: '/products',
  },
] as const;

export interface SceneWindow {
  readonly scene: StoryboardScene;
  readonly startMs: number;
  readonly endMs: number;
}

export const STORYBOARD_TIMELINE: readonly SceneWindow[] = (() => {
  const windows: SceneWindow[] = [];
  let cursor = 0;
  for (const scene of STORYBOARD_SCENES) {
    windows.push({
      scene,
      startMs: cursor,
      endMs: cursor + scene.durationMs,
    });
    cursor += scene.durationMs;
  }
  return windows;
})();

export const TOTAL_DURATION_MS = STORYBOARD_TIMELINE[STORYBOARD_TIMELINE.length - 1].endMs;

export interface PlayheadSnapshot {
  readonly clampedTimeMs: number;
  readonly overallProgress: number; // 0..1
  readonly activeIndex: number;
  readonly activeScene: StoryboardScene;
  readonly sceneElapsedMs: number;
  readonly sceneProgress: number; // 0..1
}

export function clampTimeMs(timeMs: number): number {
  if (!Number.isFinite(timeMs) || timeMs <= 0) return 0;
  if (timeMs >= TOTAL_DURATION_MS) return TOTAL_DURATION_MS;
  return timeMs;
}

export function getPlayheadSnapshot(timeMs: number): PlayheadSnapshot {
  const clamped = clampTimeMs(timeMs);
  for (let i = 0; i < STORYBOARD_TIMELINE.length; i++) {
    const win = STORYBOARD_TIMELINE[i];
    const isLast = i === STORYBOARD_TIMELINE.length - 1;
    if (clamped < win.endMs || isLast) {
      const elapsed = Math.max(0, Math.min(win.scene.durationMs, clamped - win.startMs));
      const sceneProgress = win.scene.durationMs > 0 ? elapsed / win.scene.durationMs : 1;
      return {
        clampedTimeMs: clamped,
        overallProgress: TOTAL_DURATION_MS > 0 ? clamped / TOTAL_DURATION_MS : 1,
        activeIndex: i,
        activeScene: win.scene,
        sceneElapsedMs: elapsed,
        sceneProgress,
      };
    }
  }
  const last = STORYBOARD_TIMELINE[STORYBOARD_TIMELINE.length - 1];
  return {
    clampedTimeMs: TOTAL_DURATION_MS,
    overallProgress: 1,
    activeIndex: STORYBOARD_TIMELINE.length - 1,
    activeScene: last.scene,
    sceneElapsedMs: last.scene.durationMs,
    sceneProgress: 1,
  };
}

export function getSceneStartMs(index: number): number {
  const safeIndex = Math.max(0, Math.min(STORYBOARD_TIMELINE.length - 1, Math.floor(index)));
  return STORYBOARD_TIMELINE[safeIndex].startMs;
}

export function getAdjacentSceneStartMs(currentIndex: number, direction: -1 | 1): number {
  const count = STORYBOARD_TIMELINE.length;
  const nextIndex = (currentIndex + direction + count) % count;
  return STORYBOARD_TIMELINE[nextIndex].startMs;
}

/**
 * Formats milliseconds into broadcast-style MM:SS.d timecode (e.g. 00:14.2)
 */
export function formatTimecode(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((clamped % 1000) / 100);
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

/**
 * Generates a formatted full Voice-Over cue sheet ready to copy for studio recording
 */
export function buildVoiceOverScriptDocument(locale: Locale): string {
  const header =
    locale === 'id'
      ? 'NASKAH VOICE-OVER — MERIDIAN TREASURY SHOWCASE (00:48.4)\nTempo: 135–145 WPM · Nada: Eksekutif, Tenang, Berwibawa\n============================================================\n'
      : 'VOICE-OVER SCRIPT — MERIDIAN TREASURY SHOWCASE (00:48.4)\nTempo: 135–145 WPM · Tone: Executive, Calm, Authoritative\n============================================================\n';

  const lines = STORYBOARD_TIMELINE.map((win) => {
    const start = formatTimecode(win.startMs);
    const end = formatTimecode(win.endMs);
    return `[${start} – ${end}] ${win.scene.chapterCode}. ${win.scene.label[locale]}\nVO: "${win.scene.voScript[locale]}"\n(${win.scene.voDirection[locale]})`;
  });

  return `${header}\n${lines.join('\n\n')}`;
}

/**
 * Smooth easeOutCubic helper for synchronized tabular number counters
 */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Smooth easeInOutQuart for cinematic camera motion and trajectory reveals
 */
export function easeInOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}
