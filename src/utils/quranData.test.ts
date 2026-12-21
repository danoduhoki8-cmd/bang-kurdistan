import test from 'node:test';
import assert from 'node:assert/strict';
import { QURAN_SURAHS } from '../data/quranSurahs';
import {
  filterSurahs,
  formatArabicNumber,
  shouldShowBismillahHeader,
  stripBismillahPrefix,
} from './quranHelpers';

test('QURAN_SURAHS contains all 114 Holy Surahs totaling 6236 ayahs', () => {
  assert.equal(QURAN_SURAHS.length, 114);
  let totalAyahs = 0;
  for (let i = 0; i < QURAN_SURAHS.length; i += 1) {
    const s = QURAN_SURAHS[i];
    assert.equal(s.number, i + 1);
    assert.ok(s.nameArabic.length > 0);
    assert.ok(s.nameLatin.length > 0);
    assert.ok(s.ayahCount > 0);
    totalAyahs += s.ayahCount;
  }
  assert.equal(totalAyahs, 6236);
});

test('filterSurahs matches by Arabic name, Latin name, number, and revelation/favorites filters', () => {
  assert.equal(filterSurahs('', 'all', []).length, 114);
  assert.equal(filterSurahs('18', 'all', [])[0]?.nameArabic, 'الكهف');
  assert.equal(filterSurahs('١١٢', 'all', [])[0]?.nameArabic, 'الإخلاص');
  assert.equal(filterSurahs('الكهف', 'all', [])[0]?.number, 18);
  assert.equal(filterSurahs('الاخلاص', 'all', [])[0]?.number, 112);
  assert.equal(filterSurahs('yasin', 'all', [])[0]?.number, 36);
  assert.equal(filterSurahs('', 'favorites', [1, 18, 67]).length, 3);
  assert.equal(
    filterSurahs('', 'meccan', []).every((s) => s.revelationType === 'meccan'),
    true
  );
  assert.equal(
    filterSurahs('', 'medinan', []).every((s) => s.revelationType === 'medinan'),
    true
  );
});

test('formatArabicNumber and Bismillah stripping behave accurately', () => {
  assert.equal(formatArabicNumber(114), '١١٤');
  assert.equal(formatArabicNumber(1), '١');
  assert.equal(shouldShowBismillahHeader(1), false);
  assert.equal(shouldShowBismillahHeader(9), false);
  assert.equal(shouldShowBismillahHeader(2), true);

  assert.equal(
    stripBismillahPrefix(1, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'),
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
  );
  assert.equal(
    stripBismillahPrefix(112, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ'),
    'قُلْ هُوَ ٱللَّهُ أَحَدٌ'
  );
  assert.equal(
    stripBismillahPrefix(9, 'بَرَآءَةٌ مِّنَ ٱللَّهِ وَرَسُولِهِ'),
    'بَرَآءَةٌ مِّنَ ٱللَّهِ وَرَسُولِهِ'
  );
});
