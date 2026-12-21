import test from 'node:test';
import assert from 'node:assert/strict';
import { ADHKAR_ITEMS, DHIKR_CATEGORIES } from '../data/adhkarData';
import {
  getAdhkarByCategory,
  getCategoryProgress,
  incrementDhikrCount,
} from './adhkarHelpers';

test('ADHKAR_ITEMS covers all 5 categories with unique IDs and trilingual meanings', () => {
  assert.equal(DHIKR_CATEGORIES.length, 5);
  const ids = new Set<string>();
  for (const item of ADHKAR_ITEMS) {
    assert.equal(ids.has(item.id), false, `Duplicate dhikr id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.arabic.trim().length > 0);
    assert.ok(item.meaning.badini.trim().length > 0);
    assert.ok(item.meaning.sorani.trim().length > 0);
    assert.ok(item.meaning.en.trim().length > 0);
    assert.ok(item.source.badini.trim().length > 0);
    assert.ok(item.source.sorani.trim().length > 0);
    assert.ok(item.source.en.trim().length > 0);
    assert.ok(item.targetCount >= 1);
  }

  for (const cat of DHIKR_CATEGORIES) {
    assert.ok(getAdhkarByCategory(ADHKAR_ITEMS, cat.id).length >= 3);
  }
});

test('incrementDhikrCount caps at target and getCategoryProgress calculates completion accurately', () => {
  assert.equal(incrementDhikrCount(0, 3), 1);
  assert.equal(incrementDhikrCount(2, 3), 3);
  assert.equal(incrementDhikrCount(3, 3), 3);

  const sample = getAdhkarByCategory(ADHKAR_ITEMS, 'after_prayer');
  const counts: Record<string, number> = {
    [sample[0].id]: sample[0].targetCount,
    [sample[1].id]: sample[1].targetCount,
  };
  const progress = getCategoryProgress(sample, counts);
  assert.equal(progress.completed, 2);
  assert.equal(progress.total, sample.length);
  assert.equal(progress.percent, Math.round((2 / sample.length) * 100));
});
