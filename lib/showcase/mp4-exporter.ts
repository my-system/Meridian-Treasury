// lib/showcase/mp4-exporter.ts — Client-Side HTML5 Canvas 1080p MP4 Video Exporter
// Uses WebCodecs VideoEncoder (+ optional AudioEncoder) + mp4-muxer for frame-accurate 1080p MP4 output,
// with automatic fallback to canvas.captureStream + MediaRecorder when WebCodecs is unavailable.

import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { Locale } from '@/lib/i18n/dictionaries';
import { AspectPreset, ShowcaseSceneId } from './storyboard';
import {
  EXPORT_FPS,
  VideoCodecCandidate,
  buildExportFilename,
  buildFrameSchedule,
  computeSceneAudioSlice,
  getExportResolution,
  getFrameProgress,
  getSceneWindowById,
  getVideoCodecCandidates,
} from './export-config';
import {
  ShowcaseCanvasAssets,
  preloadShowcaseCanvasAssets,
  renderShowcaseSceneToCanvas,
} from './canvas-renderer';

export type ExportPhase =
  | 'preparing'
  | 'rendering'
  | 'encoding-audio'
  | 'muxing'
  | 'complete'
  | 'cancelled'
  | 'error';

export interface ExportProgressUpdate {
  readonly phase: ExportPhase;
  readonly currentFrame: number;
  readonly totalFrames: number;
  readonly percent: number; // 0..100
  readonly codecLabel: string;
}

export interface SceneMp4ExportOptions {
  readonly sceneId: ShowcaseSceneId;
  readonly aspect: AspectPreset;
  readonly locale: Locale;
  readonly showCaptions: boolean;
  readonly includeAudio: boolean;
  readonly voTrackUrl: string;
  readonly fps?: number;
  readonly previewCanvas?: HTMLCanvasElement | null;
  readonly signal?: AbortSignal;
  readonly onProgress?: (update: ExportProgressUpdate) => void;
}

export interface SceneMp4ExportResult {
  readonly blob: Blob;
  readonly blobUrl: string;
  readonly filename: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly width: number;
  readonly height: number;
  readonly durationMs: number;
  readonly fps: number;
  readonly codecLabel: string;
  readonly hasAudio: boolean;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Export cancelled by user', 'AbortError');
  }
}

async function pickSupportedVideoCodec(
  width: number,
  height: number,
  fps: number
): Promise<{ candidate: VideoCodecCandidate; config: VideoEncoderConfig } | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  for (const candidate of getVideoCodecCandidates()) {
    const config: VideoEncoderConfig = {
      codec: candidate.webCodecsString,
      width,
      height,
      bitrate: candidate.bitrate,
      framerate: fps,
      latencyMode: 'realtime',
      hardwareAcceleration: 'prefer-hardware',
      ...(candidate.muxerCodec === 'avc' ? { avc: { format: 'avc' } } : {}),
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support.supported) {
        return { candidate, config: support.config ?? config };
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

interface DecodedAudioSlice {
  readonly sampleRate: number;
  readonly numberOfChannels: number;
  readonly channelData: Float32Array[];
  readonly totalSamples: number;
}

async function loadAndSliceVoAudio(
  voTrackUrl: string,
  sceneStartMs: number,
  sceneEndMs: number,
  includeAudio: boolean
): Promise<DecodedAudioSlice | null> {
  if (!includeAudio || !voTrackUrl || typeof AudioContext === 'undefined') {
    return null;
  }
  try {
    const res = await fetch(voTrackUrl);
    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;

    const ctx = new AudioCtor();
    try {
      const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
      const slice = computeSceneAudioSlice(
        sceneStartMs,
        sceneEndMs,
        audioBuffer.duration,
        includeAudio
      );
      if (!slice.shouldInclude) return null;

      const sampleRate = audioBuffer.sampleRate;
      const startSample = Math.floor(slice.startSec * sampleRate);
      const endSample = Math.min(
        audioBuffer.length,
        Math.floor(slice.endSec * sampleRate)
      );
      const totalSamples = Math.max(0, endSample - startSample);
      if (totalSamples < 512) return null;

      const numberOfChannels = Math.min(2, audioBuffer.numberOfChannels);
      const channelData: Float32Array[] = [];
      for (let ch = 0; ch < numberOfChannels; ch++) {
        const full = audioBuffer.getChannelData(ch);
        channelData.push(full.slice(startSample, endSample));
      }
      return { sampleRate, numberOfChannels, channelData, totalSamples };
    } finally {
      ctx.close().catch(() => {});
    }
  } catch {
    return null;
  }
}

async function pickSupportedAudioCodec(
  sampleRate: number,
  numberOfChannels: number
): Promise<{ webCodecsString: string; muxerCodec: 'aac' | 'opus'; bitrate: number } | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  const candidates: Array<{ webCodecsString: string; muxerCodec: 'aac' | 'opus'; bitrate: number }> = [
    { webCodecsString: 'mp4a.40.2', muxerCodec: 'aac', bitrate: 128_000 },
    { webCodecsString: 'opus', muxerCodec: 'opus', bitrate: 128_000 },
  ];
  for (const cand of candidates) {
    try {
      const support = await AudioEncoder.isConfigSupported({
        codec: cand.webCodecsString,
        sampleRate,
        numberOfChannels,
        bitrate: cand.bitrate,
      });
      if (support.supported) return cand;
    } catch {
      // Try next audio codec
    }
  }
  return null;
}

function mirrorToPreviewCanvas(
  source: HTMLCanvasElement,
  preview?: HTMLCanvasElement | null
) {
  if (!preview) return;
  const pCtx = preview.getContext('2d');
  if (!pCtx) return;
  pCtx.clearRect(0, 0, preview.width, preview.height);
  pCtx.drawImage(source, 0, 0, preview.width, preview.height);
}

/**
 * Primary path: WebCodecs VideoEncoder + mp4-muxer for crisp, deterministic, zero-drop 1080p MP4.
 */
async function exportWithWebCodecsMp4(
  options: SceneMp4ExportOptions,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  assets: ShowcaseCanvasAssets,
  selectedVideo: { candidate: VideoCodecCandidate; config: VideoEncoderConfig }
): Promise<SceneMp4ExportResult> {
  const win = getSceneWindowById(options.sceneId);
  const res = getExportResolution(options.aspect);
  const schedule = buildFrameSchedule(win.scene.durationMs, options.fps ?? EXPORT_FPS);

  options.onProgress?.({
    phase: 'preparing',
    currentFrame: 0,
    totalFrames: schedule.totalFrames,
    percent: 4,
    codecLabel: selectedVideo.candidate.label,
  });

  const audioSlice = await loadAndSliceVoAudio(
    options.voTrackUrl,
    win.startMs,
    win.endMs,
    options.includeAudio
  );
  throwIfAborted(options.signal);

  const selectedAudio = audioSlice
    ? await pickSupportedAudioCodec(audioSlice.sampleRate, audioSlice.numberOfChannels)
    : null;
  const hasAudio = Boolean(audioSlice && selectedAudio);

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: selectedVideo.candidate.muxerCodec,
      width: res.width,
      height: res.height,
    },
    ...(hasAudio && audioSlice && selectedAudio
      ? {
          audio: {
            codec: selectedAudio.muxerCodec,
            numberOfChannels: audioSlice.numberOfChannels,
            sampleRate: audioSlice.sampleRate,
          },
        }
      : {}),
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });

  let videoEncodeError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      videoEncodeError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure(selectedVideo.config);

  try {
    const keyFrameInterval = Math.max(15, schedule.fps);
    for (let frameIdx = 0; frameIdx < schedule.totalFrames; frameIdx++) {
      throwIfAborted(options.signal);
      if (videoEncodeError) throw videoEncodeError;

      const progress = getFrameProgress(frameIdx, schedule.totalFrames);
      renderShowcaseSceneToCanvas({
        ctx,
        width: res.width,
        height: res.height,
        locale: options.locale,
        sceneId: options.sceneId,
        progress,
        aspect: options.aspect,
        showCaptions: options.showCaptions,
        captionText: win.scene.voScript[options.locale],
        assets,
      });

      const isUiTick = frameIdx === 0 || frameIdx % 5 === 0 || frameIdx === schedule.totalFrames - 1;
      if (isUiTick) {
        mirrorToPreviewCanvas(canvas, options.previewCanvas);
      }

      const timestampUs = frameIdx * schedule.frameDurationUs;
      const frame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: schedule.frameDurationUs,
      });

      try {
        videoEncoder.encode(frame, {
          keyFrame: frameIdx === 0 || frameIdx % keyFrameInterval === 0,
        });
      } finally {
        frame.close();
      }

      // Backpressure guard & UI responsiveness yield
      while (videoEncoder.encodeQueueSize > 16) {
        await new Promise((r) => window.setTimeout(r, 4));
        throwIfAborted(options.signal);
      }
      if (isUiTick) {
        const videoShare = hasAudio ? 84 : 92;
        const pct = Math.min(
          videoShare,
          Math.round(5 + ((frameIdx + 1) / schedule.totalFrames) * (videoShare - 5))
        );
        options.onProgress?.({
          phase: 'rendering',
          currentFrame: frameIdx + 1,
          totalFrames: schedule.totalFrames,
          percent: pct,
          codecLabel: selectedVideo.candidate.label,
        });
        await new Promise((r) => window.setTimeout(r, 0));
      }
    }

    await videoEncoder.flush();
    if (videoEncodeError) throw videoEncodeError;
  } finally {
    if (videoEncoder.state !== 'closed') {
      videoEncoder.close();
    }
  }

  // Optional synchronized VO audio encoding
  if (hasAudio && audioSlice && selectedAudio) {
    throwIfAborted(options.signal);
    options.onProgress?.({
      phase: 'encoding-audio',
      currentFrame: schedule.totalFrames,
      totalFrames: schedule.totalFrames,
      percent: 90,
      codecLabel: selectedVideo.candidate.label,
    });

    let audioEncodeError: Error | null = null;
    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        muxer.addAudioChunk(chunk, meta);
      },
      error: (err) => {
        audioEncodeError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure({
      codec: selectedAudio.webCodecsString,
      sampleRate: audioSlice.sampleRate,
      numberOfChannels: audioSlice.numberOfChannels,
      bitrate: selectedAudio.bitrate,
    });

    try {
      const chunkFrames = 4096;
      for (let offset = 0; offset < audioSlice.totalSamples; offset += chunkFrames) {
        throwIfAborted(options.signal);
        if (audioEncodeError) throw audioEncodeError;

        const framesThisChunk = Math.min(chunkFrames, audioSlice.totalSamples - offset);
        const planar = new Float32Array(framesThisChunk * audioSlice.numberOfChannels);
        for (let ch = 0; ch < audioSlice.numberOfChannels; ch++) {
          planar.set(
            audioSlice.channelData[ch].subarray(offset, offset + framesThisChunk),
            ch * framesThisChunk
          );
        }

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate: audioSlice.sampleRate,
          numberOfFrames: framesThisChunk,
          numberOfChannels: audioSlice.numberOfChannels,
          timestamp: Math.round((offset / audioSlice.sampleRate) * 1_000_000),
          data: planar,
        });
        try {
          audioEncoder.encode(audioData);
        } finally {
          audioData.close();
        }
      }
      await audioEncoder.flush();
    } finally {
      if (audioEncoder.state !== 'closed') {
        audioEncoder.close();
      }
    }
  }

  throwIfAborted(options.signal);
  options.onProgress?.({
    phase: 'muxing',
    currentFrame: schedule.totalFrames,
    totalFrames: schedule.totalFrames,
    percent: 97,
    codecLabel: selectedVideo.candidate.label,
  });

  muxer.finalize();

  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  const blobUrl = URL.createObjectURL(blob);
  const filename = buildExportFilename(options.sceneId, options.aspect, options.locale, 'mp4');

  options.onProgress?.({
    phase: 'complete',
    currentFrame: schedule.totalFrames,
    totalFrames: schedule.totalFrames,
    percent: 100,
    codecLabel: selectedVideo.candidate.label,
  });

  return {
    blob,
    blobUrl,
    filename,
    mimeType: 'video/mp4',
    sizeBytes: blob.size,
    width: res.width,
    height: res.height,
    durationMs: schedule.durationMs,
    fps: schedule.fps,
    codecLabel: selectedVideo.candidate.label,
    hasAudio,
  };
}

/**
 * Fallback path: HTML5 canvas.captureStream(30) + MediaRecorder (preferring video/mp4 when supported).
 */
async function exportWithMediaRecorder(
  options: SceneMp4ExportOptions,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  assets: ShowcaseCanvasAssets
): Promise<SceneMp4ExportResult> {
  if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
    throw new Error('This browser does not support HTML5 Canvas video recording.');
  }

  const win = getSceneWindowById(options.sceneId);
  const res = getExportResolution(options.aspect);
  const schedule = buildFrameSchedule(win.scene.durationMs, options.fps ?? EXPORT_FPS);

  const mimeCandidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' as const, label: 'H.264 (MP4)' },
    { mime: 'video/mp4;codecs=avc1', ext: 'mp4' as const, label: 'H.264 (MP4)' },
    { mime: 'video/mp4', ext: 'mp4' as const, label: 'MP4 Video' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm' as const, label: 'VP9 (WebM fallback)' },
    { mime: 'video/webm', ext: 'webm' as const, label: 'WebM fallback' },
  ];

  const chosen =
    mimeCandidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) ?? mimeCandidates[mimeCandidates.length - 1];

  const stream = canvas.captureStream(schedule.fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: chosen.mime,
    videoBitsPerSecond: 8_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mime.split(';')[0] }));
    recorder.onerror = () => reject(new Error('MediaRecorder encoding failed.'));
  });

  recorder.start(250);
  const startWall = performance.now();

  try {
    let frameIdx = 0;
    while (true) {
      throwIfAborted(options.signal);
      const elapsedMs = performance.now() - startWall;
      const progress = Math.min(1, elapsedMs / schedule.durationMs);
      frameIdx = Math.min(schedule.totalFrames, Math.max(1, Math.round(progress * schedule.totalFrames)));

      renderShowcaseSceneToCanvas({
        ctx,
        width: res.width,
        height: res.height,
        locale: options.locale,
        sceneId: options.sceneId,
        progress,
        aspect: options.aspect,
        showCaptions: options.showCaptions,
        captionText: win.scene.voScript[options.locale],
        assets,
      });

      mirrorToPreviewCanvas(canvas, options.previewCanvas);

      options.onProgress?.({
        phase: 'rendering',
        currentFrame: frameIdx,
        totalFrames: schedule.totalFrames,
        percent: Math.min(95, Math.round(progress * 95)),
        codecLabel: chosen.label,
      });

      if (elapsedMs >= schedule.durationMs) break;
      await new Promise((r) => window.setTimeout(r, Math.round(1000 / schedule.fps)));
    }
  } catch (err) {
    if (recorder.state !== 'inactive') recorder.stop();
    stream.getTracks().forEach((t) => t.stop());
    throw err;
  }

  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  const blob = await stopPromise;
  const blobUrl = URL.createObjectURL(blob);
  const filename = buildExportFilename(options.sceneId, options.aspect, options.locale, chosen.ext);

  options.onProgress?.({
    phase: 'complete',
    currentFrame: schedule.totalFrames,
    totalFrames: schedule.totalFrames,
    percent: 100,
    codecLabel: chosen.label,
  });

  return {
    blob,
    blobUrl,
    filename,
    mimeType: blob.type || 'video/mp4',
    sizeBytes: blob.size,
    width: res.width,
    height: res.height,
    durationMs: schedule.durationMs,
    fps: schedule.fps,
    codecLabel: chosen.label,
    hasAudio: false,
  };
}

/**
 * Triggers a clean browser file download for the generated MP4 Blob URL.
 */
export function triggerBlobDownload(blobUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Main entry point: Captures the active showcase scene onto an offscreen 1080p HTML5 Canvas
 * and exports a ready-to-publish MP4 video file.
 */
export async function exportShowcaseSceneToMp4(
  options: SceneMp4ExportOptions
): Promise<SceneMp4ExportResult> {
  const res = getExportResolution(options.aspect);
  const canvas = document.createElement('canvas');
  canvas.width = res.width;
  canvas.height = res.height;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Unable to initialize 1080p HTML5 Canvas 2D context.');
  }

  options.onProgress?.({
    phase: 'preparing',
    currentFrame: 0,
    totalFrames: buildFrameSchedule(
      getSceneWindowById(options.sceneId).scene.durationMs,
      options.fps ?? EXPORT_FPS
    ).totalFrames,
    percent: 2,
    codecLabel: 'MP4 1080p',
  });

  const assets = await preloadShowcaseCanvasAssets();
  throwIfAborted(options.signal);

  const selectedVideo = await pickSupportedVideoCodec(
    res.width,
    res.height,
    options.fps ?? EXPORT_FPS
  );

  if (selectedVideo) {
    return exportWithWebCodecsMp4(options, canvas, ctx, assets, selectedVideo);
  }
  return exportWithMediaRecorder(options, canvas, ctx, assets);
}
