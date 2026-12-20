import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADHAN_TONES,
  DEFAULT_ADHAN_TONE_ID,
  isValidAdhanToneId,
} from './adhanAudio';
import { TRANSLATIONS } from './i18n';

test('ADHAN_TONES provides a rich catalog of calm religious tones with a valid default', () => {
  assert.ok(ADHAN_TONES.length >= 8, 'Expected at least 8 calm religious tones');
  assert.ok(isValidAdhanToneId(DEFAULT_ADHAN_TONE_ID));
  assert.equal(isValidAdhanToneId('nonexistent_tone'), false);

  const seenIds = new Set<string>();
  for (const tone of ADHAN_TONES) {
    assert.ok(!seenIds.has(tone.id), `Duplicate tone id: ${tone.id}`);
    seenIds.add(tone.id);
    assert.ok(tone.masterVolume > 0 && tone.masterVolume <= 0.2, `${tone.id} should be calm volume`);
    assert.ok(tone.attackSec >= 0.05, `${tone.id} should have smooth attack`);
    assert.ok(tone.notes.length >= 4, `${tone.id} should have melodic notes`);
    for (const note of tone.notes) {
      assert.ok(note.freq > 150 && note.freq < 1200);
      assert.ok(note.dur > 0.2);
    }

    // Verify all 3 languages translate every tone cleanly
    for (const dialect of ['badini', 'sorani', 'en'] as const) {
      const tr = TRANSLATIONS[dialect].adhanTones[tone.id];
      assert.ok(tr && tr.name.trim().length > 0, `Missing ${dialect} name for ${tone.id}`);
      assert.ok(tr && tr.note.trim().length > 0, `Missing ${dialect} note for ${tone.id}`);
    }
  }
});
