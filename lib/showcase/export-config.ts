// lib/showcase/export-config.ts — Pure Deterministic 1080p Canvas MP4 Export Configuration

import { Locale } from '@/lib/i18n/dictionaries';
import {
  AspectPreset,
  STORYBOARD_TIMELINE,
  SceneWindow,
  ShowcaseSceneId,
} from './storyboard';

export interface ExportResolution {
  readonly width: number;
  readonly height: number;
  readonly label: string;
  readonly aspect: AspectPreset;
}

export interface FrameSchedule {
  readonly fps: number;
  readonly durationMs: number;
  readonly totalFrames: number;
  readonly frameDurationUs: number;
}

export interface AudioSliceWindow {
  readonly shouldInclude: boolean;
  readonly startSec: number;
  readonly endSec: number;
  readonly durationSec: number;
}

export type MuxerVideoCodec = 'avc' | 'vp9' | 'av1';

export interface VideoCodecCandidate {
  readonly webCodecsString: string;
  readonly muxerCodec: MuxerVideoCodec;
  readonly label: string;
  readonly bitrate: number;
}

export const EXPORT_FPS = 30;
export const EXPORT_VIDEO_BITRATE = 8_000_000; // 8 Mbps marketing-grade 1080p

/**
 * Returns exact Full HD 1080p dimensions for the selected aspect ratio.
 * All dimensions are even integers (multiples of 16) for universal H.264/VP9/AV1 hardware compatibility.
 */
export function getExportResolution(aspect: AspectPreset): ExportResolution {
  if (aspect === '9:16') {
    return {
      width: 1080,
      height: 1920,
      label: '1080×1920 (1080p Vertical)',
      aspect,
    };
  }
  return {
    width: 1920,
    height: 1080,
    label: '1920×1080 (1080p Full HD)',
    aspect,
  };
}

/**
 * Computes deterministic frame stepping metadata for a given scene duration and FPS.
 */
export function buildFrameSchedule(durationMs: number, fps: number = EXPORT_FPS): FrameSchedule {
  const safeDurationMs = Math.max(500, Math.round(durationMs));
  const safeFps = Math.max(15, Math.min(60, Math.round(fps)));
  const totalFrames = Math.max(1, Math.round((safeDurationMs / 1000) * safeFps));
  const frameDurationUs = Math.round(1_000_000 / safeFps);

  return {
    fps: safeFps,
    durationMs: safeDurationMs,
    totalFrames,
    frameDurationUs,
  };
}

/**
 * Returns normalized 0..1 scene progress for a specific frame index.
 */
export function getFrameProgress(frameIndex: number, totalFrames: number): number {
  if (totalFrames <= 1) return 1;
  const clamped = Math.max(0, Math.min(totalFrames - 1, frameIndex));
  return clamped / (totalFrames - 1);
}

/**
 * Looks up the timeline window (startMs, endMs, scene metadata) for a scene ID.
 */
export function getSceneWindowById(sceneId: ShowcaseSceneId): SceneWindow {
  const found = STORYBOARD_TIMELINE.find((w) => w.scene.id === sceneId);
  return found ?? STORYBOARD_TIMELINE[0];
}

/**
 * Builds a clean, filesystem-safe marketing export filename.
 * Example: meridian-treasury-02-fx-engine-1080p-16x9-en.mp4
 */
export function buildExportFilename(
  sceneId: ShowcaseSceneId,
  aspect: AspectPreset,
  locale: Locale,
  extension: 'mp4' | 'webm' = 'mp4'
): string {
  const win = getSceneWindowById(sceneId);
  const aspectSlug = aspect === '9:16' ? '9x16' : '16x9';
  const safeId = win.scene.id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  return `meridian-treasury-${win.scene.chapterCode}-${safeId}-1080p-${aspectSlug}-${locale}.${extension}`;
}

/**
 * Computes the audio slice window from the master VO track for a single scene export.
 */
export function computeSceneAudioSlice(
  sceneStartMs: number,
  sceneEndMs: number,
  audioDurationSec: number,
  includeAudio: boolean
): AudioSliceWindow {
  if (!includeAudio || !Number.isFinite(audioDurationSec) || audioDurationSec <= 0) {
    return { shouldInclude: false, startSec: 0, endSec: 0, durationSec: 0 };
  }
  const startSec = Math.max(0, sceneStartMs / 1000);
  if (startSec >= audioDurationSec - 0.05) {
    return { shouldInclude: false, startSec: 0, endSec: 0, durationSec: 0 };
  }
  const endSec = Math.min(audioDurationSec, Math.max(startSec, sceneEndMs / 1000));
  const durationSec = Math.max(0, endSec - startSec);
  if (durationSec < 0.08) {
    return { shouldInclude: false, startSec: 0, endSec: 0, durationSec: 0 };
  }
  return {
    shouldInclude: true,
    startSec,
    endSec,
    durationSec,
  };
}

/**
 * Ordered list of WebCodecs MP4-compatible video codecs to probe.
 * H.264 High/Main/Baseline are prioritized for maximum marketing/NLE/social compatibility,
 * followed by VP9 and AV1 inside ISO BMFF MP4 for open-source Chromium builds without H.264.
 */
export function getVideoCodecCandidates(): readonly VideoCodecCandidate[] {
  return [
    {
      webCodecsString: 'avc1.640028',
      muxerCodec: 'avc',
      label: 'H.264 High (MP4)',
      bitrate: EXPORT_VIDEO_BITRATE,
    },
    {
      webCodecsString: 'avc1.4d002a',
      muxerCodec: 'avc',
      label: 'H.264 Main (MP4)',
      bitrate: EXPORT_VIDEO_BITRATE,
    },
    {
      webCodecsString: 'avc1.420028',
      muxerCodec: 'avc',
      label: 'H.264 Baseline (MP4)',
      bitrate: EXPORT_VIDEO_BITRATE,
    },
    {
      webCodecsString: 'vp09.00.41.08',
      muxerCodec: 'vp9',
      label: 'VP9 (MP4)',
      bitrate: EXPORT_VIDEO_BITRATE,
    },
    {
      webCodecsString: 'av01.0.08M.08',
      muxerCodec: 'av1',
      label: 'AV1 (MP4)',
      bitrate: 6_500_000,
    },
  ];
}

/**
 * Human-readable file size formatter (KB / MB).
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
