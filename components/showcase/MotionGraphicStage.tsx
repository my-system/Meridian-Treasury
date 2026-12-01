'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Smartphone,
  Subtitles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Locale } from '@/lib/i18n/dictionaries';
import {
  AspectPreset,
  DEFAULT_VO_AUDIO_PATH,
  DEFAULT_VO_DURATION_MS,
  STORYBOARD_SCENES,
  STORYBOARD_TIMELINE,
  TOTAL_DURATION_MS,
  buildVoiceOverScriptDocument,
  formatTimecode,
  getAdjacentSceneStartMs,
  getPlayheadSnapshot,
  getSceneStartMs,
} from '@/lib/showcase/storyboard';
import { ShowcaseSceneRenderer } from './ShowcaseScenes';
import { SceneExportModal } from './SceneExportModal';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

/**
 * Synthesizes an institutional broadcast scene-transition cue (soft filtered whoosh + warm harmonic chord)
 * using pure Web Audio API with zero external audio dependencies.
 */
function playBroadcastCue(ctx: AudioContext | null, sceneIndex: number, isOutroChord = false) {
  if (!ctx || ctx.state !== 'running') return;
  try {
    const now = ctx.currentTime;
    const roots = [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0];
    const root = roots[sceneIndex % roots.length];
    const chord = isOutroChord ? [root, root * 1.25, root * 1.5] : [root, root * 1.5];
    const decay = isOutroChord ? 1.45 : 0.58;

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.032 : 0.018, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });

    // Subtle filtered air whoosh on scene cut
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.2);
    filter.Q.setValueAtTime(1.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.02, now + 0.05);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Ignore audio context edge cases
  }
}

export function MotionGraphicStage({ locale }: { locale: Locale }) {
  const isId = locale === 'id';

  const [playheadMs, setPlayheadMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [loop, setLoop] = useState<boolean>(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [aspect, setAspect] = useState<AspectPreset>('16:9');
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [voEnabled, setVoEnabled] = useState<boolean>(true);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);

  // Built-in studio VO WAV by default, replaceable with any custom audio upload
  const [voTrackUrl, setVoTrackUrl] = useState<string>(DEFAULT_VO_AUDIO_PATH);
  const [isCustomVo, setIsCustomVo] = useState<boolean>(false);
  const [voFileName, setVoFileName] = useState<string>('Meridian Studio VO (ID · 38.1s)');
  const [voDurationMs, setVoDurationMs] = useState<number>(DEFAULT_VO_DURATION_MS);

  const voAudioRef = useRef<HTMLAudioElement | null>(null);
  const voFileInputRef = useRef<HTMLInputElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const prevSceneIdxRef = useRef<number>(0);

  const speedRef = useRef<number>(speed);
  const loopRef = useRef<boolean>(loop);
  const sfxRef = useRef<boolean>(sfxEnabled);
  const voEnabledRef = useRef<boolean>(voEnabled);
  const voDurationRef = useRef<number>(voDurationMs);
  const audioUnlockedRef = useRef<boolean>(audioUnlocked);

  useEffect(() => {
    speedRef.current = speed;
    loopRef.current = loop;
    sfxRef.current = sfxEnabled;
    voEnabledRef.current = voEnabled;
    voDurationRef.current = voDurationMs;
    audioUnlockedRef.current = audioUnlocked;
    if (voAudioRef.current) {
      voAudioRef.current.playbackRate = speed;
      voAudioRef.current.muted = !voEnabled;
    }
  }, [speed, loop, sfxEnabled, voEnabled, voDurationMs, audioUnlocked]);

  // Revoke only blob object URLs on unmount/replacement
  useEffect(() => {
    return () => {
      if (voTrackUrl.startsWith('blob:')) {
        URL.revokeObjectURL(voTrackUrl);
      }
    };
  }, [voTrackUrl]);

  const ensureWebAudioReady = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const syncVoAudio = useCallback(
    (targetMs: number, shouldPlay: boolean, fromUserGesture = false) => {
      const audio = voAudioRef.current;
      if (!audio) return;
      try {
        if (fromUserGesture) {
          ensureWebAudioReady();
        }
        const maxDurMs =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration * 1000
            : voDurationRef.current;

        audio.playbackRate = speedRef.current;
        audio.muted = !voEnabledRef.current;

        if (!shouldPlay || !voEnabledRef.current || targetMs >= maxDurMs - 60) {
          audio.pause();
          if (targetMs < maxDurMs) {
            audio.currentTime = Math.max(0, targetMs / 1000);
          }
          return;
        }

        const targetSec = Math.max(0, targetMs / 1000);
        if (Math.abs(audio.currentTime - targetSec) > 0.22) {
          audio.currentTime = targetSec;
        }

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              setAudioUnlocked(true);
            })
            .catch(() => {
              // Browser blocked unmuted autoplay before user interaction
              setAudioUnlocked(false);
            });
        }
      } catch {
        // Ignore media element edge cases
      }
    },
    [ensureWebAudioReady]
  );

  // Attempt initial sync on mount (succeeds immediately if browser allows autoplay; otherwise shows crisp unlock button)
  useEffect(() => {
    syncVoAudio(0, true, false);
  }, [syncVoAudio]);

  const snapshot = useMemo(() => getPlayheadSnapshot(playheadMs), [playheadMs]);

  // Trigger subtle broadcast sound cue on scene transitions when unlocked & SFX enabled
  useEffect(() => {
    if (snapshot.activeIndex !== prevSceneIdxRef.current) {
      prevSceneIdxRef.current = snapshot.activeIndex;
      if (sfxRef.current && audioUnlockedRef.current) {
        const isOutro = snapshot.activeIndex >= 5;
        playBroadcastCue(audioCtxRef.current, snapshot.activeIndex, isOutro);
      }
    }
  }, [snapshot.activeIndex]);

  // Master playback loop: locks to real HTMLAudioElement clock while VO is actively playing (zero drift!)
  // and seamlessly continues with wall-clock delta during muted playback or outro scenes (06-07).
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    lastFrameRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const prevTime = lastFrameRef.current ?? now;
      const delta = Math.min(120, now - prevTime) * speedRef.current;
      lastFrameRef.current = now;

      const audio = voAudioRef.current;
      const audioActivelyDriving =
        Boolean(audio) &&
        voEnabledRef.current &&
        audioUnlockedRef.current &&
        !audio!.paused &&
        !audio!.ended &&
        audio!.currentTime * 1000 < voDurationRef.current;

      if (audioActivelyDriving && audio) {
        setPlayheadMs(Math.min(TOTAL_DURATION_MS, audio.currentTime * 1000));
        return;
      }

      setPlayheadMs((prev) => {
        const next = prev + delta;
        if (next >= TOTAL_DURATION_MS) {
          if (loopRef.current) {
            if (voAudioRef.current && voEnabledRef.current && audioUnlockedRef.current) {
              voAudioRef.current.currentTime = 0;
              voAudioRef.current.play().catch(() => {});
            }
            return next % TOTAL_DURATION_MS;
          }
          setIsPlaying(false);
          if (voAudioRef.current) {
            voAudioRef.current.pause();
          }
          return TOTAL_DURATION_MS;
        }
        return next;
      });
    }, 50);

    return () => {
      window.clearInterval(timer);
      lastFrameRef.current = null;
    };
  }, [isPlaying]);

  const handleUnlockAndPlayWithVo = useCallback(() => {
    ensureWebAudioReady();
    setVoEnabled(true);
    setAudioUnlocked(true);
    setPlayheadMs(0);
    setIsPlaying(true);
    voEnabledRef.current = true;
    audioUnlockedRef.current = true;
    syncVoAudio(0, true, true);
  }, [ensureWebAudioReady, syncVoAudio]);

  const togglePlay = useCallback(() => {
    ensureWebAudioReady();
    setIsPlaying((prev) => {
      const nextPlaying = !prev;
      let targetMs = playheadMs;
      if (nextPlaying && playheadMs >= TOTAL_DURATION_MS) {
        targetMs = 0;
        setPlayheadMs(0);
      }
      syncVoAudio(targetMs, nextPlaying, true);
      return nextPlaying;
    });
  }, [ensureWebAudioReady, playheadMs, syncVoAudio]);

  const jumpToScene = useCallback(
    (idx: number) => {
      ensureWebAudioReady();
      const targetMs = getSceneStartMs(idx);
      setPlayheadMs(targetMs);
      syncVoAudio(targetMs, isPlaying, true);
    },
    [ensureWebAudioReady, isPlaying, syncVoAudio]
  );

  const stepScene = useCallback(
    (dir: -1 | 1) => {
      ensureWebAudioReady();
      const targetMs = getAdjacentSceneStartMs(snapshot.activeIndex, dir);
      setPlayheadMs(targetMs);
      syncVoAudio(targetMs, isPlaying, true);
    },
    [ensureWebAudioReady, snapshot.activeIndex, isPlaying, syncVoAudio]
  );

  const handleReplay = useCallback(() => {
    ensureWebAudioReady();
    setPlayheadMs(0);
    setIsPlaying(true);
    syncVoAudio(0, true, true);
  }, [ensureWebAudioReady, syncVoAudio]);

  const toggleVoAudio = useCallback(() => {
    ensureWebAudioReady();
    setVoEnabled((prev) => {
      const next = !prev;
      voEnabledRef.current = next;
      if (next) {
        syncVoAudio(playheadMs, isPlaying, true);
      } else if (voAudioRef.current) {
        voAudioRef.current.pause();
      }
      return next;
    });
  }, [ensureWebAudioReady, playheadMs, isPlaying, syncVoAudio]);

  const toggleSfx = useCallback(() => {
    ensureWebAudioReady();
    setSfxEnabled((prev) => {
      const next = !prev;
      sfxRef.current = next;
      if (next) {
        setAudioUnlocked(true);
        playBroadcastCue(audioCtxRef.current, prevSceneIdxRef.current, false);
      }
      return next;
    });
  }, [ensureWebAudioReady]);

  const handleVoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (voTrackUrl.startsWith('blob:')) {
      URL.revokeObjectURL(voTrackUrl);
    }
    const url = URL.createObjectURL(file);
    setVoTrackUrl(url);
    setIsCustomVo(true);
    setVoFileName(file.name);
    setVoEnabled(true);
    setAudioUnlocked(true);
    setPlayheadMs(0);
    setIsPlaying(true);
    e.target.value = '';
  };

  const resetToBuiltInVo = () => {
    if (voTrackUrl.startsWith('blob:')) {
      URL.revokeObjectURL(voTrackUrl);
    }
    setVoTrackUrl(DEFAULT_VO_AUDIO_PATH);
    setIsCustomVo(false);
    setVoFileName('Meridian Studio VO (ID · 38.1s)');
    setVoDurationMs(DEFAULT_VO_DURATION_MS);
    setPlayheadMs(0);
    syncVoAudio(0, isPlaying, true);
  };

  const handleCopyScript = async () => {
    const doc = buildVoiceOverScriptDocument(locale);
    try {
      await navigator.clipboard.writeText(doc);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  // Keyboard shortcuts (Space, Left/Right Arrows, R, C, M, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (exportModalOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepScene(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepScene(-1);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReplay();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setShowCaptions((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleVoAudio();
      } else if (e.key === 'Escape' && cinemaMode && !exportModalOpen) {
        setCinemaMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, stepScene, handleReplay, toggleVoAudio, cinemaMode, exportModalOpen]);

  const handleOpenExportModal = useCallback(() => {
    setIsPlaying(false);
    if (voAudioRef.current) {
      voAudioRef.current.pause();
    }
    setExportModalOpen(true);
  }, []);

  const handleTimelineScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetMs = Number(e.target.value);
    setPlayheadMs(targetMs);
    syncVoAudio(targetMs, isPlaying, true);
  };

  const activeRouteHref = `/${locale}${snapshot.activeScene.routeHref}`;
  const voCurrentlySpeaking =
    isPlaying && voEnabled && audioUnlocked && playheadMs < voDurationMs - 100;

  return (
    <div
      className={
        cinemaMode
          ? 'fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#07090D] p-4 sm:p-6'
          : 'space-y-4'
      }
    >
      {/* Synchronized Studio Voice-Over Audio Element */}
      <audio
        ref={voAudioRef}
        src={voTrackUrl}
        preload="auto"
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) {
            const ms = Math.round(dur * 1000);
            setVoDurationMs(ms);
            voDurationRef.current = ms;
          }
          if (isPlaying && voEnabled) {
            syncVoAudio(playheadMs, true, isCustomVo);
          }
        }}
      />

      {/* Hidden file picker for replacing VO audio */}
      <input
        ref={voFileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleVoUpload}
        className="hidden"
        aria-label={isId ? 'Unggah berkas audio Voice-Over pengganti' : 'Upload replacement Voice-Over audio file'}
      />

      {/* Top Director Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border px-4 py-2.5 ${
          cinemaMode
            ? 'border-white/15 bg-[#111622] text-[#F8FAFC]'
            : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0B0F17]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`font-ledger text-[12px] font-semibold ${
              cinemaMode ? 'text-[#34D399]' : 'text-[#1D4ED8]'
            }`}
          >
            {snapshot.activeScene.chapterCode} / 07
          </span>
          <span aria-hidden="true" className={cinemaMode ? 'text-white/25' : 'text-[#CBD5E1]'}>
            ·
          </span>
          <span className="text-[13px] font-semibold">
            {snapshot.activeScene.label[locale]}
          </span>
          <span aria-hidden="true" className={cinemaMode ? 'text-white/25' : 'text-[#CBD5E1]'}>
            ·
          </span>
          <span
            data-testid="showcase-timecode"
            className={`font-ledger text-[12px] ${cinemaMode ? 'text-[#94A3B8]' : 'text-[#5A6475]'}`}
          >
            {formatTimecode(snapshot.clampedTimeMs)} / {formatTimecode(TOTAL_DURATION_MS)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Aspect Ratio Switcher (16:9 Widescreen vs 9:16 Reels) */}
          <div
            role="group"
            aria-label={isId ? 'Rasio Layar' : 'Aspect Ratio'}
            className={`flex items-center rounded-[6px] p-0.5 ${
              cinemaMode ? 'border border-white/12 bg-[#090B0E]' : 'border border-[#E2E8F0] bg-[#F7F8FA]'
            }`}
          >
            <button
              type="button"
              onClick={() => setAspect('16:9')}
              aria-pressed={aspect === '16:9'}
              className={`inline-flex h-[30px] items-center gap-1.5 rounded-[4px] px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                aspect === '16:9'
                  ? cinemaMode
                    ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                  : cinemaMode
                    ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>16:9</span>
            </button>
            <button
              type="button"
              onClick={() => setAspect('9:16')}
              aria-pressed={aspect === '9:16'}
              className={`inline-flex h-[30px] items-center gap-1.5 rounded-[4px] px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                aspect === '9:16'
                  ? cinemaMode
                    ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                  : cinemaMode
                    ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    : 'text-[#5A6475] hover:text-[#0B0F17]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>9:16</span>
            </button>
          </div>

          {/* Active VO Track Indicator + Replace VO Button */}
          <div
            className={`inline-flex h-[34px] items-center gap-2 rounded-[6px] border px-2.5 text-[12px] font-medium ${
              cinemaMode
                ? 'border-[#34D399]/40 bg-[#064E3B]/30 text-[#34D399]'
                : 'border-[#BBF7D0] bg-[#ECFDF5] text-[#065F46]'
            }`}
          >
            <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {/* Animated 4-bar studio voice equalizer */}
            <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
              {[0, 1, 2, 3].map((bar) => {
                const hPct = voCurrentlySpeaking
                  ? 35 + Math.round(Math.abs(Math.sin(playheadMs / 180 + bar * 1.4)) * 65)
                  : 22;
                return (
                  <span
                    key={bar}
                    className="w-[2px] rounded-full bg-current transition-[height] duration-75"
                    style={{ height: `${hPct}%` }}
                  />
                );
              })}
            </span>
            <span className="max-w-[115px] truncate">{voFileName}</span>
            {isCustomVo && (
              <button
                type="button"
                onClick={resetToBuiltInVo}
                aria-label={isId ? 'Kembalikan audio VO bawaan' : 'Restore built-in VO audio'}
                className="rounded p-0.5 hover:bg-black/10"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => voFileInputRef.current?.click()}
            className={`inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
              cinemaMode
                ? 'border-white/15 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
            }`}
          >
            <Upload className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>{isId ? 'Ganti VO' : 'Replace VO'}</span>
          </button>

          {/* Download Current Scene as 1080p MP4 */}
          <button
            type="button"
            onClick={handleOpenExportModal}
            aria-label={isId ? 'Unduh adegan ini sebagai MP4 1080p' : 'Export current scene as 1080p MP4'}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[6px] bg-[#047857] px-3 text-[12px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#065F46] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isId ? 'Unduh MP4 1080p' : 'Export 1080p MP4'}</span>
          </button>

          {/* Open Live Module Button */}
          <Link
            href={activeRouteHref}
            className={`inline-flex h-[34px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-semibold transition-colors whitespace-nowrap ${
              cinemaMode
                ? 'border-white/15 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
            }`}
          >
            <span>{isId ? 'Buka Halaman Asli' : 'Inspect Live Route'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {/* Cinema Mode Toggle */}
          <button
            type="button"
            onClick={() => setCinemaMode((prev) => !prev)}
            aria-label={cinemaMode ? 'Exit cinema mode' : 'Enter cinema mode'}
            className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border transition-colors ${
              cinemaMode
                ? 'border-white/15 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
            }`}
          >
            {cinemaMode ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Cinema Stage Frame */}
      <div className="flex w-full justify-center">
        <div
          data-testid="showcase-stage"
          data-scene={snapshot.activeScene.id}
          data-aspect={aspect}
          data-vo-unlocked={audioUnlocked ? 'true' : 'false'}
          className={`relative w-full overflow-hidden rounded-[12px] border shadow-2xl transition-all duration-300 ${
            cinemaMode ? 'border-white/20' : 'border-[#1E293B]'
          } ${
            aspect === '16:9'
              ? cinemaMode
                ? 'aspect-[16/9] max-w-[1180px] min-h-[420px] sm:min-h-[520px]'
                : 'aspect-[16/9] max-w-[960px] min-h-[400px] sm:min-h-[490px]'
              : 'aspect-[9/16] max-w-[390px] min-h-[690px]'
          }`}
        >
          {/* Scene Progress Top Hairline */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 z-30 h-[3px] bg-white/10">
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${snapshot.sceneProgress * 100}%`,
                backgroundColor: snapshot.activeScene.accentHex,
              }}
            />
          </div>

          {/* One-Click Studio VO Audio Unlock Banner (shown only if browser autoplay paused audio) */}
          {!audioUnlocked && voEnabled && (
            <button
              type="button"
              onClick={handleUnlockAndPlayWithVo}
              className="absolute right-4 top-4 z-40 inline-flex items-center gap-2 rounded-[8px] border border-[#34D399]/60 bg-[#07090D]/90 px-3.5 py-2 text-[12px] font-semibold text-[#F8FAFC] shadow-xl backdrop-blur-md transition-colors hover:bg-[#064E3B]"
            >
              <Volume2 className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
              <span>{isId ? 'Putar dengan Suara VO' : 'Play with Studio VO'}</span>
            </button>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={snapshot.activeScene.id}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.015 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full"
            >
              <ShowcaseSceneRenderer
                locale={locale}
                sceneId={snapshot.activeScene.id}
                sceneProgress={snapshot.sceneProgress}
                aspect={aspect}
                showCaptions={showCaptions}
                captionText={snapshot.activeScene.voScript[locale]}
                onReplay={handleReplay}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Broadcast Playback Transport & Scrubber */}
      <div
        className={`rounded-[10px] border p-4 ${
          cinemaMode
            ? 'border-white/15 bg-[#111622] text-[#F8FAFC]'
            : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#0B0F17]'
        }`}
      >
        {/* Multi-Segment Chapter Progress Bar + Range Scrubber */}
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1.5">
            {STORYBOARD_TIMELINE.map((win, idx) => {
              const isPast = snapshot.activeIndex > idx;
              const isCurrent = snapshot.activeIndex === idx;
              const fillPct = isPast ? 100 : isCurrent ? snapshot.sceneProgress * 100 : 0;
              return (
                <button
                  key={win.scene.id}
                  type="button"
                  onClick={() => jumpToScene(idx)}
                  aria-label={`Jump to ${win.scene.chapterCode} ${win.scene.label[locale]}`}
                  className="group flex flex-col gap-1 text-left"
                >
                  <div
                    className={`h-1.5 w-full overflow-hidden rounded-[2px] ${
                      cinemaMode ? 'bg-white/15' : 'bg-[#E2E8F0]'
                    }`}
                  >
                    <div
                      className="h-full rounded-[2px] transition-[width] duration-75"
                      style={{
                        width: `${fillPct}%`,
                        backgroundColor: isCurrent ? '#1D4ED8' : '#047857',
                      }}
                    />
                  </div>
                  <span
                    className={`hidden truncate font-ledger text-[10px] sm:block ${
                      isCurrent
                        ? cinemaMode
                          ? 'font-bold text-[#F8FAFC]'
                          : 'font-bold text-[#1D4ED8]'
                        : cinemaMode
                          ? 'text-[#94A3B8] group-hover:text-[#F8FAFC]'
                          : 'text-[#5A6475] group-hover:text-[#0B0F17]'
                    }`}
                  >
                    {win.scene.chapterCode}. {win.scene.label[locale]}
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="range"
            aria-label={isId ? 'Penggeser linimasa animasi' : 'Animation timeline scrubber'}
            min={0}
            max={TOTAL_DURATION_MS}
            step={50}
            value={Math.round(snapshot.clampedTimeMs)}
            onChange={handleTimelineScrub}
            className={cinemaMode ? 'ledger-range-dark w-full' : 'ledger-range w-full'}
          />
        </div>

        {/* Transport Controls Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? (isId ? 'Jeda animasi' : 'Pause showcase') : isId ? 'Putar animasi' : 'Play showcase'}
              className="inline-flex h-[38px] items-center gap-2 rounded-[6px] bg-[#1D4ED8] px-4 text-[13px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>{isId ? 'Jeda' : 'Pause'}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{isId ? 'Putar' : 'Play'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => stepScene(-1)}
              aria-label={isId ? 'Adegan sebelumnya' : 'Previous scene'}
              className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-[6px] border transition-colors ${
                cinemaMode
                  ? 'border-white/15 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                  : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
              }`}
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => stepScene(1)}
              aria-label={isId ? 'Adegan berikutnya' : 'Next scene'}
              className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-[6px] border transition-colors ${
                cinemaMode
                  ? 'border-white/15 bg-white/5 text-[#F8FAFC] hover:bg-white/10'
                  : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#0B0F17] hover:bg-[#F7F8FA]'
              }`}
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label={isId ? 'Ulangi dari awal' : 'Restart from beginning'}
              className={`inline-flex h-[38px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-medium transition-colors whitespace-nowrap ${
                cinemaMode
                  ? 'border-white/15 bg-white/5 text-[#CBD5E1] hover:bg-white/10'
                  : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#3F4756] hover:bg-[#F7F8FA]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isId ? 'Ulangi' : 'Restart'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Speed Selector */}
            <div
              role="group"
              aria-label={isId ? 'Kecepatan putar' : 'Playback speed'}
              className={`flex items-center rounded-[6px] p-0.5 ${
                cinemaMode ? 'border border-white/12 bg-[#090B0E]' : 'border border-[#E2E8F0] bg-[#F7F8FA]'
              }`}
            >
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`h-[30px] rounded-[4px] px-2 font-ledger text-[11px] font-semibold transition-colors ${
                    speed === sp
                      ? cinemaMode
                        ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#0B0F17] shadow-xs'
                      : cinemaMode
                        ? 'text-[#94A3B8] hover:text-[#F8FAFC]'
                        : 'text-[#5A6475] hover:text-[#0B0F17]'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            {/* VO Audio Toggle */}
            <button
              type="button"
              onClick={toggleVoAudio}
              aria-pressed={voEnabled}
              aria-label={voEnabled ? (isId ? 'Bisukan audio VO' : 'Mute VO audio') : isId ? 'Aktifkan audio VO' : 'Enable VO audio'}
              className={`inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                voEnabled
                  ? cinemaMode
                    ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                    : 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                  : cinemaMode
                    ? 'border-white/15 bg-white/5 text-[#94A3B8]'
                    : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#5A6475]'
              }`}
            >
              {voEnabled ? (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{voEnabled ? (isId ? 'VO Aktif' : 'VO On') : isId ? 'VO Mati' : 'VO Off'}</span>
            </button>

            {/* Broadcast SFX Cue Toggle */}
            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? 'Mute transition SFX' : 'Enable transition SFX'}
              className={`inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-medium transition-colors whitespace-nowrap ${
                sfxEnabled
                  ? cinemaMode
                    ? 'border-[#60A5FA]/60 bg-[#1D4ED8]/20 text-[#93C5FD]'
                    : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                  : cinemaMode
                    ? 'border-white/15 bg-white/5 text-[#94A3B8]'
                    : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#5A6475]'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{sfxEnabled ? 'SFX' : 'SFX Off'}</span>
            </button>

            {/* Live VO Subtitle Toggle */}
            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              aria-pressed={showCaptions}
              aria-label={showCaptions ? 'Hide VO subtitles' : 'Show VO subtitles'}
              className={`inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-medium transition-colors whitespace-nowrap ${
                showCaptions
                  ? cinemaMode
                    ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                    : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                  : cinemaMode
                    ? 'border-white/15 bg-white/5 text-[#94A3B8]'
                    : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#5A6475]'
              }`}
            >
              <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CC</span>
            </button>

            {/* Loop Toggle */}
            <button
              type="button"
              onClick={() => setLoop((prev) => !prev)}
              aria-pressed={loop}
              className={`inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border px-3 text-[12px] font-medium transition-colors whitespace-nowrap ${
                loop
                  ? cinemaMode
                    ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                    : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                  : cinemaMode
                    ? 'border-white/15 bg-white/5 text-[#94A3B8]'
                    : 'border-[#CBD5E1] bg-[#FFFFFF] text-[#5A6475]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Loop</span>
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Voice-Over Script & Studio Cue Sheet (hidden in fullscreen cinema mode) */}
      {!cinemaMode && (
        <div className="space-y-6 pt-2">
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="font-ledger text-[11px] font-semibold text-[#047857]">
                  {isId ? 'AUDIO VOICE-OVER TERSINKRONISASI · 00:48.4' : 'SYNCHRONIZED STUDIO VOICE-OVER · 00:48.4'}
                </p>
                <h2 className="mt-1 font-display text-[20px] font-bold tracking-[-0.02em] text-[#0B0F17]">
                  {isId ? 'Naskah VO & Timecode Tersinkronisasi' : 'Synced VO Script & Waveform Timecodes'}
                </h2>
                <p className="mt-1 text-[13px] text-[#5A6475]">
                  {isId
                    ? 'Rekaman VO studio Anda (38,1 dtk) sudah terpasang otomatis dan dikalibrasi hingga milidetik ke jeda antar-adegan 01–05, dilanjutkan penutup visual 06–07.'
                    : 'The studio Indonesian VO recording (38.1s) is embedded and calibrated to exact inter-scene silence gaps for Scenes 01–05, followed by closing Scenes 06–07.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex h-[36px] items-center gap-1.5 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-[12px] font-semibold text-[#0B0F17] transition-colors hover:bg-[#F7F8FA] whitespace-nowrap"
                >
                  {copiedScript ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                      <span className="text-[#047857]">{isId ? 'Naskah Disalin' : 'Script Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#5A6475]" aria-hidden="true" />
                      <span>{isId ? 'Salin Naskah VO' : 'Copy VO Script'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5">
              {STORYBOARD_TIMELINE.map((win, idx) => {
                const active = snapshot.activeIndex === idx;
                return (
                  <button
                    key={win.scene.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    className={`grid w-full gap-2 rounded-[8px] border p-3.5 text-left transition-colors sm:grid-cols-12 sm:items-center ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/65'
                        : 'border-[#E2E8F0] bg-[#F7F8FA]/60 hover:border-[#94A3B8] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="sm:col-span-3">
                      <p className={`font-ledger text-[11px] font-bold ${active ? 'text-[#1D4ED8]' : 'text-[#0B0F17]'}`}>
                        {formatTimecode(win.startMs)} – {formatTimecode(win.endMs)}
                      </p>
                      <p className="mt-0.5 text-[12px] font-semibold text-[#3F4756]">
                        {win.scene.chapterCode}. {win.scene.label[locale]}
                      </p>
                    </div>
                    <div className="sm:col-span-6">
                      <p className="text-[13px] font-medium leading-relaxed text-[#0B0F17]">
                        “{win.scene.voScript[locale]}”
                      </p>
                    </div>
                    <div className="sm:col-span-3 sm:text-right">
                      <span
                        className={`inline-block font-ledger text-[10px] font-semibold ${
                          win.scene.hasBuiltInVo ? 'text-[#047857]' : 'text-[#5A6475]'
                        }`}
                      >
                        {win.scene.hasBuiltInVo
                          ? isId
                            ? '✓ Audio VO Sinkron'
                            : '✓ Synced VO Track'
                          : isId
                            ? 'Visual + SFX Penutup'
                            : 'Visual + SFX Outro'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Storyboard Chapter Directory */}
          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[#0B0F17]">
                {isId ? 'Daftar Adegan Storyboard (7 Bab)' : 'Interactive Storyboard Chapters (7 Scenes)'}
              </h2>
              <p className="font-ledger text-[11px] text-[#5A6475]">
                {isId
                  ? 'Pintasan: Space (Putar/Jeda) · ← / → (Adegan) · M (VO) · C (Subtitle) · R (Ulangi)'
                  : 'Shortcuts: Space (Play/Pause) · ← / → (Scene) · M (VO) · C (Captions) · R (Restart)'}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STORYBOARD_SCENES.map((scene, idx) => {
                const active = snapshot.activeIndex === idx;
                const startMs = STORYBOARD_TIMELINE[idx].startMs;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    className={`flex flex-col justify-between rounded-[10px] border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#94A3B8]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-ledger text-[11px]">
                        <span className={`truncate ${active ? 'font-bold text-[#1D4ED8]' : 'text-[#5A6475]'}`}>
                          {scene.chapterCode}. {scene.label[locale]}
                        </span>
                        <span className="shrink-0 text-[#5A6475]">{formatTimecode(startMs)}</span>
                      </div>
                      <p className="mt-2 font-display text-[14px] font-bold leading-snug text-[#0B0F17]">
                        {scene.headline[locale]}
                      </p>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-[#3F4756]">
                        {scene.subline[locale]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {exportModalOpen && (
        <SceneExportModal
          key={`${snapshot.activeScene.id}-${aspect}`}
          open={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          locale={locale}
          sceneId={snapshot.activeScene.id}
          sceneProgress={snapshot.sceneProgress}
          aspect={aspect}
          defaultShowCaptions={showCaptions}
          defaultVoEnabled={voEnabled}
          voTrackUrl={voTrackUrl}
        />
      )}
    </div>
  );
}
