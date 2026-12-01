import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
} from './storyboard';

test('Storyboard timeline is contiguous and calibrated to uploaded VO waveform (48,400ms total)', () => {
  assert.equal(STORYBOARD_SCENES.length, 7);
  assert.equal(TOTAL_DURATION_MS, 48_400);
  assert.equal(DEFAULT_VO_DURATION_MS, 38_090);
  assert.ok(DEFAULT_VO_AUDIO_PATH.endsWith('.wav'));

  const expectedStarts = [0, 6_100, 13_200, 20_800, 29_000, 38_200, 43_200];
  for (let i = 0; i < STORYBOARD_TIMELINE.length; i++) {
    const win = STORYBOARD_TIMELINE[i];
    assert.equal(win.startMs, expectedStarts[i]);
    assert.equal(win.endMs - win.startMs, win.scene.durationMs);
    assert.ok(win.scene.voScript.id.length > 20);
    assert.ok(win.scene.voScript.en.length > 20);
  }
});

test('getPlayheadSnapshot maps VO-synced boundaries and progress accurately', () => {
  const start = getPlayheadSnapshot(0);
  assert.equal(start.activeScene.id, 'opening');
  assert.equal(start.sceneProgress, 0);

  const fxStart = getPlayheadSnapshot(6_100);
  assert.equal(fxStart.activeScene.id, 'fx-engine');
  assert.equal(fxStart.sceneProgress, 0);

  const cardMid = getPlayheadSnapshot(20_800 + 4_100);
  assert.equal(cardMid.activeScene.id, 'corporate-card');
  assert.equal(Math.round(cardMid.sceneProgress * 100), 50);

  const end = getPlayheadSnapshot(999_999);
  assert.equal(end.activeScene.id, 'closing-finale');
  assert.equal(end.clampedTimeMs, TOTAL_DURATION_MS);
  assert.equal(end.sceneProgress, 1);
});

test('Scene navigation wraps cleanly, timecodes format deterministically, and VO cue sheet exports all 7 scenes', () => {
  assert.equal(getAdjacentSceneStartMs(0, -1), getSceneStartMs(6));
  assert.equal(getAdjacentSceneStartMs(6, 1), 0);
  assert.equal(formatTimecode(0), '00:00.0');
  assert.equal(formatTimecode(13_200), '00:13.2');
  assert.equal(formatTimecode(48_400), '00:48.4');

  const idDoc = buildVoiceOverScriptDocument('id');
  assert.ok(idDoc.includes('[00:00.0 – 00:06.1]'));
  assert.ok(idDoc.includes('[00:43.2 – 00:48.4]'));
  assert.ok(idDoc.includes('Meridian Treasury'));
});
