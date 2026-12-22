import { stripBismillahPrefix } from './quranHelpers';
import {
  OFFLINE_SURAH_NUMBERS,
  OFFLINE_UTHMANI_SURAHS,
} from '../data/kurdishQuranCurated';

export interface QuranAyah {
  numberInSurah: number;
  text: string;
}

export interface SurahContent {
  number: number;
  ayahs: QuranAyah[];
  cachedAt: number;
}

const CACHE_PREFIX = 'kurdistan_quran_surah_v1_';

function readCachedSurah(surahNumber: number): SurahContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${surahNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SurahContent;
    if (!Array.isArray(parsed.ayahs) || parsed.ayahs.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedSurah(content: SurahContent): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${CACHE_PREFIX}${content.number}`,
      JSON.stringify(content)
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function isSurahCached(surahNumber: number): boolean {
  return OFFLINE_SURAH_NUMBERS.has(surahNumber) || readCachedSurah(surahNumber) !== null;
}

/**
 * Loads authentic Uthmani script ayahs for a surah, caching locally for offline reading.
 */
export async function fetchSurahContent(
  surahNumber: number,
  signal?: AbortSignal
): Promise<SurahContent> {
  const cached = readCachedSurah(surahNumber);
  if (cached) return cached;

  const bundled = OFFLINE_UTHMANI_SURAHS[surahNumber];
  if (bundled && bundled.length > 0) {
    return {
      number: surahNumber,
      ayahs: bundled,
      cachedAt: Date.now(),
    };
  }

  // Primary: AlQuran.cloud Uthmani script (free, CORS-friendly, no API key)
  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`,
      { signal }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        data?: { ayahs?: Array<{ numberInSurah: number; text: string }> };
      };
      const rawAyahs = json.data?.ayahs;
      if (Array.isArray(rawAyahs) && rawAyahs.length > 0) {
        const content: SurahContent = {
          number: surahNumber,
          ayahs: rawAyahs.map((a, idx) => ({
            numberInSurah: a.numberInSurah,
            text: idx === 0 ? stripBismillahPrefix(surahNumber, a.text) : a.text.trim(),
          })),
          cachedAt: Date.now(),
        };
        writeCachedSurah(content);
        return content;
      }
    }
  } catch (err) {
    if (signal?.aborted) throw err;
    // Fall through to CDN mirror
  }

  // Fallback mirror: fawazahmed0/quran-api via jsDelivr CDN
  const fallbackRes = await fetch(
    `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmani/${surahNumber}.json`,
    { signal }
  );
  if (!fallbackRes.ok) {
    throw new Error('Unable to fetch surah');
  }
  const fallbackJson = (await fallbackRes.json()) as {
    chapter?: Array<{ verse: number; text: string }>;
  };
  const chapter = fallbackJson.chapter;
  if (!Array.isArray(chapter) || chapter.length === 0) {
    throw new Error('Invalid surah response');
  }

  const content: SurahContent = {
    number: surahNumber,
    ayahs: chapter.map((a, idx) => ({
      numberInSurah: a.verse,
      text: idx === 0 ? stripBismillahPrefix(surahNumber, a.text) : a.text.trim(),
    })),
    cachedAt: Date.now(),
  };
  writeCachedSurah(content);
  return content;
}
