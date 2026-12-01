'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Mic,
  Subtitles,
  X,
  AlertCircle,
} from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';
import { AspectPreset, ShowcaseSceneId, formatTimecode } from '@/lib/showcase/storyboard';
import {
  EXPORT_FPS,
  buildExportFilename,
  buildFrameSchedule,
  formatFileSize,
  getExportResolution,
  getSceneWindowById,
} from '@/lib/showcase/export-config';
import {
  preloadShowcaseCanvasAssets,
  renderShowcaseSceneToCanvas,
} from '@/lib/showcase/canvas-renderer';
import {
  ExportPhase,
  ExportProgressUpdate,
  SceneMp4ExportResult,
  exportShowcaseSceneToMp4,
  triggerBlobDownload,
} from '@/lib/showcase/mp4-exporter';

interface SceneExportModalProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  sceneId: ShowcaseSceneId;
  sceneProgress: number;
  aspect: AspectPreset;
  defaultShowCaptions: boolean;
  defaultVoEnabled: boolean;
  voTrackUrl: string;
}

export function SceneExportModal({
  open,
  onClose,
  locale,
  sceneId,
  sceneProgress,
  aspect,
  defaultShowCaptions,
  defaultVoEnabled,
  voTrackUrl,
}: SceneExportModalProps) {
  const isId = locale === 'id';
  const sceneWindow = useMemo(() => getSceneWindowById(sceneId), [sceneId]);
  const resolution = useMemo(() => getExportResolution(aspect), [aspect]);
  const schedule = useMemo(
    () => buildFrameSchedule(sceneWindow.scene.durationMs, EXPORT_FPS),
    [sceneWindow.scene.durationMs]
  );

  const [burnCaptions, setBurnCaptions] = useState<boolean>(defaultShowCaptions);
  const [includeAudio, setIncludeAudio] = useState<boolean>(
    defaultVoEnabled && sceneWindow.scene.hasBuiltInVo
  );
  const [phase, setPhase] = useState<ExportPhase | 'idle'>('idle');
  const [progress, setProgress] = useState<ExportProgressUpdate>({
    phase: 'preparing',
    currentFrame: 0,
    totalFrames: schedule.totalFrames,
    percent: 0,
    codecLabel: 'H.264 (MP4)',
  });
  const [result, setResult] = useState<SceneMp4ExportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const isExporting =
    phase === 'preparing' ||
    phase === 'rendering' ||
    phase === 'encoding-audio' ||
    phase === 'muxing';

  // Clean up object URLs and abort pending jobs on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (result?.blobUrl) {
        URL.revokeObjectURL(result.blobUrl);
      }
    };
  }, [result]);

  // Render crisp initial HTML5 Canvas preview frame when modal opens or toggles change
  useEffect(() => {
    if (!open || isExporting) return;
    let cancelled = false;

    const previewCanvas = previewCanvasRef.current;
    if (!previewCanvas) return;

    preloadShowcaseCanvasAssets().then((assets) => {
      if (cancelled || !previewCanvasRef.current) return;
      const offscreen = document.createElement('canvas');
      offscreen.width = resolution.width;
      offscreen.height = resolution.height;
      const oCtx = offscreen.getContext('2d', { alpha: false });
      const pCtx = previewCanvasRef.current.getContext('2d');
      if (!oCtx || !pCtx) return;

      const sampleProgress = sceneProgress > 0.25 ? sceneProgress : 0.72;
      renderShowcaseSceneToCanvas({
        ctx: oCtx,
        width: resolution.width,
        height: resolution.height,
        locale,
        sceneId,
        progress: sampleProgress,
        aspect,
        showCaptions: burnCaptions,
        captionText: sceneWindow.scene.voScript[locale],
        assets,
      });

      pCtx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
      pCtx.drawImage(
        offscreen,
        0,
        0,
        previewCanvasRef.current.width,
        previewCanvasRef.current.height
      );
    });

    return () => {
      cancelled = true;
    };
  }, [open, isExporting, resolution, locale, sceneId, sceneProgress, aspect, burnCaptions, sceneWindow]);

  const handleCancelOrClose = useCallback(() => {
    if (isExporting) {
      abortControllerRef.current?.abort();
      setPhase('cancelled');
      return;
    }
    onClose();
  }, [isExporting, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCancelOrClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleCancelOrClose]);

  const handleStartExport = async () => {
    if (isExporting) return;

    if (result?.blobUrl) {
      URL.revokeObjectURL(result.blobUrl);
      setResult(null);
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setErrorMessage(null);
    setPhase('preparing');

    try {
      const exported = await exportShowcaseSceneToMp4({
        sceneId,
        aspect,
        locale,
        showCaptions: burnCaptions,
        includeAudio: includeAudio && sceneWindow.scene.hasBuiltInVo,
        voTrackUrl,
        fps: EXPORT_FPS,
        previewCanvas: previewCanvasRef.current,
        signal: controller.signal,
        onProgress: (update) => {
          setPhase(update.phase);
          setProgress(update);
        },
      });

      setResult(exported);
      setPhase('complete');
      triggerBlobDownload(exported.blobUrl, exported.filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setPhase('cancelled');
        return;
      }
      setPhase('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isId
            ? 'Gagal mengekspor video MP4 dari kanvas.'
            : 'Failed to export 1080p MP4 video from canvas.'
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  if (!open) return null;

  const previewW = aspect === '9:16' ? 360 : 640;
  const previewH = aspect === '9:16' ? 640 : 360;
  const plannedFilename = buildExportFilename(sceneId, aspect, locale, 'mp4');

  const phaseText = (() => {
    switch (phase) {
      case 'preparing':
        return isId ? 'Menyiapkan kanvas 1080p & aset visual…' : 'Preparing 1080p canvas & visual assets…';
      case 'rendering':
        return isId
          ? `Merender frame ${progress.currentFrame} / ${progress.totalFrames} (${progress.percent}%)`
          : `Rendering frame ${progress.currentFrame} / ${progress.totalFrames} (${progress.percent}%)`;
      case 'encoding-audio':
        return isId ? 'Menyinkronkan audio VO adegan…' : 'Encoding synced scene VO audio…';
      case 'muxing':
        return isId ? 'Menyusun wadah MP4 1080p…' : 'Muxing final 1080p MP4 container…';
      case 'complete':
        return isId ? 'Ekspor 1080p MP4 selesai & diunduh!' : '1080p MP4 exported & downloaded!';
      case 'cancelled':
        return isId ? 'Ekspor dibatalkan.' : 'Export cancelled.';
      case 'error':
        return errorMessage ?? (isId ? 'Ekspor gagal.' : 'Export failed.');
      default:
        return isId
          ? 'Siap menangkap animasi adegan aktif langsung ke video MP4 Full HD 1080p.'
          : 'Ready to capture the active animation scene directly into a Full HD 1080p MP4 file.';
    }
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090D]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scene-export-modal-title"
      data-testid="export-modal"
      data-export-phase={phase}
    >
      <div className="w-full max-w-[780px] overflow-hidden rounded-[12px] border border-white/15 bg-[#0D131F] text-[#F8FAFC] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="font-ledger text-[11px] font-semibold tracking-wider text-[#34D399]">
              {isId ? 'EKSPOR MARKETING · HTML5 CANVAS 1080P' : 'MARKETING EXPORT · HTML5 CANVAS 1080P'}
            </p>
            <h2
              id="scene-export-modal-title"
              className="mt-0.5 font-display text-[19px] font-bold tracking-[-0.02em] text-[#F8FAFC]"
            >
              {sceneWindow.scene.chapterCode}. {sceneWindow.scene.label[locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCancelOrClose}
            aria-label={isExporting ? (isId ? 'Batalkan ekspor' : 'Cancel export') : isId ? 'Tutup dialog ekspor' : 'Close export dialog'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-[#FFFFFF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="grid gap-5 p-5 sm:grid-cols-12">
          {/* Live 1080p Canvas Capture Preview */}
          <div className="flex flex-col items-center justify-center sm:col-span-7">
            <div
              className={`relative flex w-full items-center justify-center overflow-hidden rounded-[10px] border border-white/15 bg-[#07090D] ${
                aspect === '9:16' ? 'max-w-[230px] aspect-[9/16]' : 'aspect-[16/9]'
              }`}
            >
              <canvas
                ref={previewCanvasRef}
                width={previewW}
                height={previewH}
                data-testid="export-canvas-preview"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-2 truncate font-ledger text-[11px] text-[#94A3B8] max-w-full">
              {result ? result.filename : plannedFilename}
            </p>
          </div>

          {/* Export Specs & Controls */}
          <div className="flex flex-col justify-between gap-4 sm:col-span-5">
            <div className="space-y-3">
              <div className="rounded-[8px] border border-white/10 bg-[#090D16] p-3 font-ledger text-[11px] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">{isId ? 'Resolusi' : 'Resolution'}</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {resolution.width}×{resolution.height} (1080p)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">{isId ? 'Durasi Adegan' : 'Scene Duration'}</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {formatTimecode(sceneWindow.scene.durationMs)} ({schedule.totalFrames} frames)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">{isId ? 'Format' : 'Format'}</span>
                  <span className="font-semibold text-[#34D399]">
                    {result ? result.codecLabel : 'MP4 · 8 Mbps'}
                  </span>
                </div>
                {result && (
                  <div className="flex items-center justify-between border-t border-white/10 pt-1.5">
                    <span className="text-[#94A3B8]">{isId ? 'Ukuran File' : 'File Size'}</span>
                    <span data-testid="export-file-size" className="font-bold text-[#34D399]">
                      {formatFileSize(result.sizeBytes)}
                    </span>
                  </div>
                )}
              </div>

              {/* Burn-in Captions Toggle */}
              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[12px]">
                <span className="flex items-center gap-2 font-medium text-[#F8FAFC]">
                  <Subtitles className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>{isId ? 'Sertakan Subtitle (CC)' : 'Burn-in Captions (CC)'}</span>
                </span>
                <input
                  type="checkbox"
                  checked={burnCaptions}
                  disabled={isExporting}
                  onChange={(e) => setBurnCaptions(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
              </label>

              {/* Include Scene VO Audio Toggle */}
              <label
                className={`flex items-center justify-between gap-2 rounded-[8px] border border-white/10 px-3 py-2.5 text-[12px] ${
                  sceneWindow.scene.hasBuiltInVo
                    ? 'cursor-pointer bg-white/[0.03]'
                    : 'cursor-not-allowed bg-white/[0.01] opacity-55'
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-[#F8FAFC]">
                  <Mic className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                  <span>
                    {sceneWindow.scene.hasBuiltInVo
                      ? isId
                        ? 'Sertakan Audio VO Adegan'
                        : 'Include Scene VO Audio'
                      : isId
                        ? 'Adegan Penutup (Visual)'
                        : 'Ambient Outro (Video Only)'}
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={includeAudio && sceneWindow.scene.hasBuiltInVo}
                  disabled={isExporting || !sceneWindow.scene.hasBuiltInVo}
                  onChange={(e) => setIncludeAudio(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
              </label>
            </div>

            {/* Status & Progress Meter */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[12px]">
                {isExporting && (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#60A5FA]" aria-hidden="true" />
                )}
                {phase === 'complete' && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#34D399]" aria-hidden="true" />
                )}
                {phase === 'error' && (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#FB923C]" aria-hidden="true" />
                )}
                <span
                  data-testid="export-status-text"
                  className={
                    phase === 'complete'
                      ? 'font-semibold text-[#34D399]'
                      : phase === 'error'
                        ? 'font-medium text-[#FB923C]'
                        : 'text-[#CBD5E1]'
                  }
                >
                  {phaseText}
                </span>
              </div>

              {(isExporting || phase === 'complete') && (
                <div className="h-2 w-full overflow-hidden rounded-[3px] bg-white/10">
                  <div
                    className="h-full rounded-[3px] transition-[width] duration-150"
                    style={{
                      width: `${phase === 'complete' ? 100 : progress.percent}%`,
                      backgroundColor: phase === 'complete' ? '#34D399' : '#3B82F6',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#090D16] px-5 py-3.5">
          <span className="inline-flex items-center gap-1.5 font-ledger text-[11px] text-[#94A3B8]">
            <Film className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
            {isId
              ? 'Diproses lokal di browser · Siap untuk LinkedIn, Reels & Deck'
              : 'Rendered locally in browser · Ready for LinkedIn, Reels & Decks'}
          </span>

          <div className="flex items-center gap-2">
            {isExporting ? (
              <button
                type="button"
                onClick={handleCancelOrClose}
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border border-[#FB923C]/50 bg-[#7C2D12]/30 px-3.5 text-[12px] font-semibold text-[#FED7AA] transition-colors hover:bg-[#7C2D12]/50"
              >
                {isId ? 'Batalkan Render' : 'Cancel Render'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-[36px] items-center rounded-[6px] border border-white/15 bg-white/5 px-3.5 text-[12px] font-medium text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-[#FFFFFF]"
                >
                  {phase === 'complete' ? (isId ? 'Selesai' : 'Done') : isId ? 'Tutup' : 'Close'}
                </button>

                {result && phase === 'complete' ? (
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(result.blobUrl, result.filename)}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[6px] bg-[#047857] px-4 text-[12px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#065F46]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isId ? 'Unduh MP4 Lagi' : 'Download MP4 Again'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartExport}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[6px] bg-[#1D4ED8] px-4 text-[12px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isId ? 'Render & Unduh MP4 1080p' : 'Render & Download 1080p MP4'}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
