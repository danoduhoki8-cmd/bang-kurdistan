import test from 'node:test';
import assert from 'node:assert/strict';
import { transliterateAyahToKurdish } from './kurdishTajweed.ts';
import { OFFLINE_UTHMANI_SURAHS } from '../data/kurdishQuranCurated.ts';
import { getAyahAudioUrls, getGlobalAyahNumber } from './quranHelpers.ts';

test('transliterateAyahToKurdish handles Al-Fatihah with genuine Tajweed rules (Wasl, Shamsiyyah, Tafkheem/Tarqeeq, Waqf)', () => {
  const fatihah = OFFLINE_UTHMANI_SURAHS[1];
  assert.equal(fatihah.length, 7);

  // Ayah 1: Basmala — light Lam (Tarqeeq) after kasra + heavy Ra + sun assimilation
  const a1 = transliterateAyahToKurdish(fatihah[0].text);
  assert.equal(a1.kurdish, 'بیسمیل-لاھیڕ-ڕەحمانیڕ-ڕەحییم');
  assert.ok(a1.rules.includes('tarqeeq_jalalah'));
  assert.ok(a1.rules.includes('shamsiyyah'));
  assert.ok(a1.rules.includes('wasl'));

  // Ayah 6: ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ — drops long ا before Wasl (Iltaqa al-Sakinayn)
  const a6 = transliterateAyahToKurdish(fatihah[5].text);
  assert.equal(a6.kurdish, 'ئیھدینەص-صیڕاطەل-موستەقییم');
});

test('transliterateAyahToKurdish handles Al-Ikhlas Lafz al-Jalalah heavy Lam, Idgham, and Waqf', () => {
  const ikhlas = OFFLINE_UTHMANI_SURAHS[112];
  const a1 = transliterateAyahToKurdish(ikhlas[0].text);
  assert.equal(a1.kurdish, 'قول ھووەڵ-ڵاھو ئەحەد');
  assert.ok(a1.rules.includes('tafkheem_jalalah'));

  // وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ — Idgham bila Ghunnah + Mad Silah + Waqf
  const a4 = transliterateAyahToKurdish(ikhlas[3].text);
  assert.equal(a4.kurdish, 'وەلەم یەکول لەھوو کوفووەن ئەحەد');
  assert.ok(a4.rules.includes('idgham_no_ghunnah'));
  assert.ok(a4.rules.includes('silah'));
});

test('transliterateAyahToKurdish handles Huroof Muqattaat, Silent Zero, Iqlab, and Hud 11:41 Imalah', () => {
  const muq = transliterateAyahToKurdish('الٓمٓ');
  assert.equal(muq.kurdish, 'ئەلیف · لاااام-مییییم');
  assert.ok(muq.rules.includes('muqattaat'));

  // U+06DF silent zero in أُو۟لَٰٓئِكَ and Iqlab in مِنۢ بَعْدِ (mid-ayah vs waqf)
  const baqarah27Mid = transliterateAyahToKurdish('مِنۢ بَعْدِ أُو۟لَٰٓئِكَ هُمُ');
  assert.ok(baqarah27Mid.kurdish.includes('میم بەعدی'));
  assert.ok(baqarah27Mid.kurdish.includes('ئولاائیکە'));
  assert.ok(baqarah27Mid.rules.includes('iqlab'));

  const baqarah27Waqf = transliterateAyahToKurdish('مِنۢ بَعْدِ أُو۟لَٰٓئِكَ');
  assert.ok(baqarah27Waqf.kurdish.includes('ئولاائیک'));

  // Hud 11:41 Imalah (مَجْر۪ىٰهَا)
  const imalah = transliterateAyahToKurdish('مَجْر۪ىٰهَا');
  assert.equal(imalah.kurdish, 'مەجرێھا');
  assert.ok(imalah.rules.includes('imalah'));
});

test('getGlobalAyahNumber and getAyahAudioUrls calculate accurate ayah indices across 6236 ayahs', () => {
  assert.equal(getGlobalAyahNumber(1, 1), 1);
  assert.equal(getGlobalAyahNumber(2, 1), 8);
  assert.equal(getGlobalAyahNumber(114, 6), 6236);
  const urls = getAyahAudioUrls(112, 1);
  assert.ok(urls[0].endsWith('/6222.mp3'));
  assert.ok(urls[1].endsWith('/112001.mp3'));
});
