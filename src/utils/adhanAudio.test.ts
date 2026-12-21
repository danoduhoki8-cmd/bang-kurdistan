import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ADHAN_TONES,
  DEFAULT_ADHAN_TONE_ID,
  isValidAdhanToneId,
} from './adhanAudio';
import { TRANSLATIONS } from './i18n';

test('ADHAN_TONES uses the real 4-second azan_main.mp3 recording with translations in all locales', () => {
  assert.equal(ADHAN_TONES.length, 1);
  assert.equal(DEFAULT_ADHAN_TONE_ID, 'azan_main');
  assert.ok(isValidAdhanToneId(DEFAULT_ADHAN_TONE_ID));
  assert.equal(isValidAdhanToneId('hijaz_serenity'), false);

  const tone = ADHAN_TONES[0];
  assert.equal(tone.audioUrl, '/sounds/azan_main.mp3');
  assert.equal(tone.soundFile, 'azan_main.mp3');
  assert.ok(tone.durationMs >= 3900 && tone.durationMs <= 4200);

  const mp3Path = path.resolve(process.cwd(), 'public/sounds/azan_main.mp3');
  assert.ok(fs.existsSync(mp3Path), 'Expected public/sounds/azan_main.mp3 to exist');
  assert.ok(fs.statSync(mp3Path).size > 10_000, 'Expected non-empty MP3 asset');

  for (const dialect of ['badini', 'sorani', 'en'] as const) {
    const tr = TRANSLATIONS[dialect].adhanTones[tone.id];
    assert.ok(tr && tr.name.trim().length > 0, `Missing ${dialect} name for ${tone.id}`);
    assert.ok(tr && tr.note.trim().length > 0, `Missing ${dialect} note for ${tone.id}`);
  }
});
