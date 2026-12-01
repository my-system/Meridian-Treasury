import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPORT_FPS,
  buildExportFilename,
  buildFrameSchedule,
  computeSceneAudioSlice,
  formatFileSize,
  getExportResolution,
  getFrameProgress,
  getSceneWindowById,
  getVideoCodecCandidates,
} from './export-config';

test('getExportResolution returns exact 1080p dimensions for 16:9 and 9:16', () => {
  const wide = getExportResolution('16:9');
  assert.equal(wide.width, 1920);
  assert.equal(wide.height, 1080);
  assert.equal(wide.width % 16, 0);

  const vertical = getExportResolution('9:16');
  assert.equal(vertical.width, 1080);
  assert.equal(vertical.height, 1920);
  assert.equal(vertical.height % 16, 0);
});

test('buildFrameSchedule calculates deterministic 30fps frame counts and microsecond intervals', () => {
  const sched = buildFrameSchedule(7100, EXPORT_FPS);
  assert.equal(sched.fps, 30);
  assert.equal(sched.totalFrames, 213);
  assert.equal(sched.frameDurationUs, 33333);
});

test('getFrameProgress clamps smoothly between 0 and 1', () => {
  assert.equal(getFrameProgress(0, 100), 0);
  assert.equal(getFrameProgress(99, 100), 1);
  assert.equal(getFrameProgress(50, 101), 0.5);
  assert.equal(getFrameProgress(-5, 100), 0);
  assert.equal(getFrameProgress(200, 100), 1);
});

test('buildExportFilename produces clean marketing-ready MP4 filenames', () => {
  assert.equal(
    buildExportFilename('fx-engine', '16:9', 'en'),
    'meridian-treasury-02-fx-engine-1080p-16x9-en.mp4'
  );
  assert.equal(
    buildExportFilename('corporate-card', '9:16', 'id'),
    'meridian-treasury-04-corporate-card-1080p-9x16-id.mp4'
  );
});

test('computeSceneAudioSlice slices VO scenes cleanly and skips outro scenes beyond VO duration', () => {
  const win2 = getSceneWindowById('fx-engine');
  const slice2 = computeSceneAudioSlice(win2.startMs, win2.endMs, 38.09, true);
  assert.equal(slice2.shouldInclude, true);
  assert.equal(slice2.startSec, 6.1);
  assert.equal(slice2.endSec, 13.2);
  assert.ok(Math.abs(slice2.durationSec - 7.1) < 0.001);

  const win6 = getSceneWindowById('kyb-custody');
  const slice6 = computeSceneAudioSlice(win6.startMs, win6.endMs, 38.09, true);
  assert.equal(slice6.shouldInclude, false);

  const disabled = computeSceneAudioSlice(win2.startMs, win2.endMs, 38.09, false);
  assert.equal(disabled.shouldInclude, false);
});

test('getVideoCodecCandidates prioritizes H.264 before VP9 and AV1', () => {
  const list = getVideoCodecCandidates();
  assert.ok(list.length >= 4);
  assert.equal(list[0].muxerCodec, 'avc');
  assert.ok(list.some((c) => c.muxerCodec === 'vp9'));
});

test('formatFileSize formats KB and MB cleanly', () => {
  assert.equal(formatFileSize(0), '0 KB');
  assert.equal(formatFileSize(512_000), '500 KB');
  assert.equal(formatFileSize(3_145_728), '3.00 MB');
});
