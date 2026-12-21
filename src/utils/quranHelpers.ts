import { QURAN_SURAHS, type RevelationType, type SurahMeta } from '../data/quranSurahs';

export type QuranFilter = 'all' | RevelationType | 'favorites';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export const BISMILLAH_DISPLAY = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

export function formatArabicNumber(num: number): string {
  return String(Math.max(0, Math.floor(num)))
    .split('')
    .map((ch) => ARABIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function normalizeArabicSearch(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // strip harakat/tashkeel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ـ/g, '');
}

export function filterSurahs(
  query: string,
  filter: QuranFilter,
  favoriteNumbers: number[],
  surahs: SurahMeta[] = QURAN_SURAHS
): SurahMeta[] {
  const normalizedQuery = normalizeArabicSearch(query);
  const favSet = new Set(favoriteNumbers);

  return surahs.filter((surah) => {
    if (filter === 'meccan' && surah.revelationType !== 'meccan') return false;
    if (filter === 'medinan' && surah.revelationType !== 'medinan') return false;
    if (filter === 'favorites' && !favSet.has(surah.number)) return false;

    if (!normalizedQuery) return true;

    const arabicNorm = normalizeArabicSearch(surah.nameArabic);
    const latinNorm = surah.nameLatin.toLowerCase().replace(/[^a-z0-9]/g, '');
    const queryLatinNorm = normalizedQuery.replace(/[^a-z0-9]/g, '');

    return (
      String(surah.number) === normalizedQuery ||
      formatArabicNumber(surah.number) === normalizedQuery ||
      arabicNorm.includes(normalizedQuery) ||
      (queryLatinNorm.length > 0 && latinNorm.includes(queryLatinNorm))
    );
  });
}

/**
 * Strips the leading Bismillah from Ayah 1 for Surahs 2..114 (excluding Surah 1 and Surah 9)
 * so the UI can display a clean centered ornamental Bismillah header without duplication.
 */
export function stripBismillahPrefix(surahNumber: number, ayahText: string): string {
  if (surahNumber === 1 || surahNumber === 9) {
    return ayahText.trim();
  }
  const cleaned = ayahText.replace(/^\uFEFF/, '').trim();
  const normalized = cleaned
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا');

  if (normalized.startsWith('بسم الله الرحمن الرحيم')) {
    const words = cleaned.split(/\s+/);
    if (words.length >= 4) {
      return words.slice(4).join(' ').trim() || cleaned;
    }
  }
  return cleaned;
}

export function shouldShowBismillahHeader(surahNumber: number): boolean {
  return surahNumber !== 1 && surahNumber !== 9;
}

export function getSurahAudioUrl(surahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${surahNumber}.mp3`;
}
