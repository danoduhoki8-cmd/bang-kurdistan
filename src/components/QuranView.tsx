import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { QURAN_SURAHS, type SurahMeta } from '../data/quranSurahs';
import {
  BISMILLAH_DISPLAY,
  filterSurahs,
  formatArabicNumber,
  getSurahAudioUrl,
  shouldShowBismillahHeader,
  type QuranFilter,
} from '../utils/quranHelpers';
import {
  fetchSurahContent,
  isSurahCached,
  type SurahContent,
} from '../utils/quranApi';
import type { Translations } from '../utils/i18n';

interface QuranViewProps {
  t: Translations;
  onOpenEasyReading?: (surahNumber: number) => void;
}

interface QuranBookmark {
  surahNumber: number;
  ayahNumber: number;
}

const BOOKMARK_KEY = 'kurdistan_quran_bookmark_v1';
const FAVORITES_KEY = 'kurdistan_quran_favorites_v1';
const FONT_SIZE_KEY = 'kurdistan_quran_font_size_v1';
const VIEW_MODE_KEY = 'kurdistan_quran_view_mode_v1';

const MIN_FONT_SIZE = 20;
const MAX_FONT_SIZE = 38;
const DEFAULT_FONT_SIZE = 26;

function loadBookmark(): QuranBookmark | null {
  try {
    const raw = window.localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuranBookmark>;
    if (
      typeof parsed.surahNumber === 'number' &&
      parsed.surahNumber >= 1 &&
      parsed.surahNumber <= 114 &&
      typeof parsed.ayahNumber === 'number' &&
      parsed.ayahNumber >= 1
    ) {
      return { surahNumber: parsed.surahNumber, ayahNumber: parsed.ayahNumber };
    }
    return null;
  } catch {
    return null;
  }
}

function loadFavorites(): number[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is number => typeof n === 'number' && n >= 1 && n <= 114
    );
  } catch {
    return [];
  }
}

function loadFontSize(): number {
  try {
    const raw = Number(window.localStorage.getItem(FONT_SIZE_KEY));
    if (Number.isFinite(raw) && raw >= MIN_FONT_SIZE && raw <= MAX_FONT_SIZE) {
      return raw;
    }
    return DEFAULT_FONT_SIZE;
  } catch {
    return DEFAULT_FONT_SIZE;
  }
}

function loadViewMode(): 'mushaf' | 'list' {
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_KEY);
    return raw === 'list' ? 'list' : 'mushaf';
  } catch {
    return 'mushaf';
  }
}

export function QuranView({ t, onOpenEasyReading }: QuranViewProps) {
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QuranFilter>('all');
  const [favorites, setFavorites] = useState<number[]>(loadFavorites);
  const [bookmark, setBookmark] = useState<QuranBookmark | null>(loadBookmark);
  const [fontSize, setFontSize] = useState<number>(loadFontSize);
  const [viewMode, setViewMode] = useState<'mushaf' | 'list'>(loadViewMode);

  const [surahContent, setSurahContent] = useState<SurahContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const BackIcon = t.dir === 'rtl' ? ArrowRight : ArrowLeft;
  const PrevIcon = t.dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = t.dir === 'rtl' ? ChevronLeft : ChevronRight;

  // Persist user reading preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage failures
    }
  }, [favorites]);

  useEffect(() => {
    try {
      if (bookmark) {
        window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmark));
      }
    } catch {
      // Ignore storage failures
    }
  }, [bookmark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, String(fontSize));
    } catch {
      // Ignore storage failures
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_MODE_KEY, viewMode);
    } catch {
      // Ignore storage failures
    }
  }, [viewMode]);

  // Stop audio when leaving surah or unmounting
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [selectedSurahNum]);

  // Fetch surah ayahs (from localStorage cache or AlQuran.cloud API)
  useEffect(() => {
    if (selectedSurahNum === null) return;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);
    setSurahContent(null);
    setAudioState('idle');

    fetchSurahContent(selectedSurahNum, controller.signal)
      .then((content) => {
        if (!controller.signal.aborted) {
          setSurahContent(content);
          setLoading(false);
          setBookmark((prev) =>
            prev && prev.surahNumber === selectedSurahNum
              ? prev
              : { surahNumber: selectedSurahNum, ayahNumber: 1 }
          );
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true);
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [selectedSurahNum, reloadTick]);

  const filteredSurahs = useMemo(
    () => filterSurahs(query, filter, favorites, QURAN_SURAHS),
    [query, filter, favorites]
  );

  const activeSurah: SurahMeta | null = useMemo(
    () =>
      selectedSurahNum !== null
        ? QURAN_SURAHS.find((s) => s.number === selectedSurahNum) ?? null
        : null,
    [selectedSurahNum]
  );

  const bookmarkedSurah: SurahMeta | null = useMemo(
    () =>
      bookmark
        ? QURAN_SURAHS.find((s) => s.number === bookmark.surahNumber) ?? null
        : null,
    [bookmark]
  );

  function toggleFavorite(surahNumber: number) {
    setFavorites((prev) =>
      prev.includes(surahNumber)
        ? prev.filter((id) => id !== surahNumber)
        : [...prev, surahNumber]
    );
  }

  function handleBookmarkAyah(surahNumber: number, ayahNumber: number) {
    setBookmark({ surahNumber, ayahNumber });
  }

  function handleToggleAudio() {
    if (!activeSurah) return;

    if (audioState === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setAudioState('idle');
      return;
    }

    if (!audioRef.current) {
      const audio = new Audio(getSurahAudioUrl(activeSurah.number));
      audio.preload = 'none';
      audio.addEventListener('canplay', () => {
        if (audioRef.current === audio && !audio.paused) {
          setAudioState('playing');
        }
      });
      audio.addEventListener('playing', () => {
        if (audioRef.current === audio) setAudioState('playing');
      });
      audio.addEventListener('ended', () => {
        if (audioRef.current === audio) setAudioState('idle');
      });
      audio.addEventListener('error', () => {
        if (audioRef.current === audio) setAudioState('error');
      });
      audioRef.current = audio;
    }

    setAudioState('loading');
    audioRef.current
      .play()
      .then(() => {
        setAudioState('playing');
      })
      .catch(() => {
        setAudioState('error');
      });
  }

  // Dedicated Surah Reading View
  if (activeSurah) {
    const isFav = favorites.includes(activeSurah.number);
    const hasPrev = activeSurah.number > 1;
    const hasNext = activeSurah.number < 114;

    return (
      <div className="px-4 pt-2 pb-6" data-testid="quran-reader">
        {/* Top Surah Control Bar */}
        <div className="sticky top-2 z-20 mb-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,36,56,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="quran-back-btn"
              onClick={() => setSelectedSurahNum(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-[#13293D] hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
              <span>{t.quranBackToList}</span>
            </button>

            <div className="min-w-0 flex-1 text-center">
              <h1 className="font-quran truncate text-xl font-bold leading-tight text-[#13293D] dark:text-slate-100">
                سورة {activeSurah.nameArabic}
              </h1>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {activeSurah.revelationType === 'meccan' ? t.quranMeccan : t.quranMedinan} •{' '}
                {formatArabicNumber(activeSurah.ayahCount)} {t.quranAyahsLabel}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleFavorite(activeSurah.number)}
              aria-label={isFav ? t.quranUnfavorite : t.quranFavorite}
              aria-pressed={isFav}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border cursor-pointer ${
                isFav
                  ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-600/60 dark:bg-amber-950/50 dark:text-amber-400'
                  : 'border-slate-200 bg-white text-slate-400 hover:text-amber-500 dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Controls row: Recitation Audio + Font Size + Mushaf/List toggle */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <button
              type="button"
              data-testid="quran-audio-btn"
              onClick={handleToggleAudio}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                audioState === 'playing'
                  ? 'bg-[#0F766E] text-white dark:bg-emerald-600'
                  : audioState === 'error'
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'bg-emerald-50 text-[#0F766E] hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300'
              }`}
            >
              {audioState === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : audioState === 'playing' ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : audioState === 'error' ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span>
                {audioState === 'playing'
                  ? t.quranAudioPause
                  : audioState === 'error'
                    ? t.quranAudioError
                    : t.quranAudioPlay}
              </span>
            </button>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  data-testid="quran-font-dec"
                  aria-label={t.quranFontSmaller}
                  onClick={() => setFontSize((s) => Math.max(MIN_FONT_SIZE, s - 2))}
                  className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#13293D] dark:text-slate-300 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[26px] text-center text-[11px] font-bold tabular-nums text-[#13293D] dark:text-slate-200">
                  {fontSize}
                </span>
                <button
                  type="button"
                  data-testid="quran-font-inc"
                  aria-label={t.quranFontLarger}
                  onClick={() => setFontSize((s) => Math.min(MAX_FONT_SIZE, s + 2))}
                  className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-[#13293D] dark:text-slate-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                data-testid="quran-view-toggle"
                onClick={() =>
                  setViewMode((prev) => (prev === 'mushaf' ? 'list' : 'mushaf'))
                }
                className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-[#13293D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {viewMode === 'mushaf' ? t.quranViewList : t.quranViewMushaf}
              </button>

              {onOpenEasyReading && (
                <button
                  type="button"
                  data-testid="quran-to-easy-btn"
                  onClick={() => onOpenEasyReading(activeSurah.number)}
                  className="inline-flex h-8 items-center rounded-lg bg-[#13293D] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0f2233] dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer whitespace-nowrap"
                >
                  {t.navEasyQuran}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Reading Surface */}
        <div className="rounded-3xl border border-amber-200/70 bg-[#FFFCF5] p-5 shadow-[0_4px_20px_rgba(15,36,56,0.06)] dark:border-amber-800/30 dark:bg-[#101824]">
          {/* Ornamental Bismillah */}
          {shouldShowBismillahHeader(activeSurah.number) && (
            <div className="mb-5 border-b border-amber-200/70 pb-4 text-center dark:border-amber-800/30">
              <p
                dir="rtl"
                className="font-quran text-2xl font-bold leading-relaxed text-[#0F766E] dark:text-emerald-400"
              >
                {BISMILLAH_DISPLAY}
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-slate-500 dark:text-slate-400">
              <Loader2 className="h-7 w-7 animate-spin text-[#0F766E] dark:text-emerald-400" />
              <p className="text-sm font-medium">{t.quranLoading}</p>
            </div>
          ) : loadError || !surahContent ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <BookOpen className="h-8 w-8 text-amber-600/80 dark:text-amber-400" />
              <p className="max-w-xs text-sm font-medium text-slate-700 dark:text-slate-300">
                {t.quranOfflineError}
              </p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#0c625b] dark:bg-emerald-600 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{t.quranRetry}</span>
              </button>
            </div>
          ) : viewMode === 'mushaf' ? (
            <div
              dir="rtl"
              style={{ fontSize: `${fontSize}px` }}
              className={`font-quran leading-[2.35] text-[#13293D] dark:text-slate-100 ${
                surahContent.ayahs.length <= 15 ? 'text-center' : 'text-justify'
              }`}
            >
              {surahContent.ayahs.map((ayah) => {
                const isMarked =
                  bookmark?.surahNumber === activeSurah.number &&
                  bookmark.ayahNumber === ayah.numberInSurah;
                return (
                  <span
                    key={ayah.numberInSurah}
                    onClick={() => handleBookmarkAyah(activeSurah.number, ayah.numberInSurah)}
                    className={`cursor-pointer rounded-md px-0.5 transition-colors ${
                      isMarked ? 'bg-amber-100/60 dark:bg-amber-900/30' : ''
                    }`}
                  >
                    {ayah.text}{' '}
                    <span
                      aria-label={`Ayah ${ayah.numberInSurah}`}
                      className="inline-block px-1 text-[0.75em] font-bold text-[#0F766E] dark:text-emerald-400"
                    >
                      ﴿{formatArabicNumber(ayah.numberInSurah)}﴾
                    </span>{' '}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-amber-200/50 dark:divide-slate-800">
              {surahContent.ayahs.map((ayah) => {
                const isMarked =
                  bookmark?.surahNumber === activeSurah.number &&
                  bookmark.ayahNumber === ayah.numberInSurah;
                return (
                  <div
                    key={ayah.numberInSurah}
                    className={`py-4 first:pt-1 last:pb-1 ${
                      isMarked ? 'rounded-xl bg-amber-50/90 px-3 dark:bg-amber-950/25' : ''
                    }`}
                  >
                    <p
                      dir="rtl"
                      style={{ fontSize: `${fontSize}px` }}
                      className="font-quran text-right leading-[2.25] text-[#13293D] dark:text-slate-100"
                    >
                      {ayah.text}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 px-2 text-xs font-bold text-[#0F766E] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400">
                        {formatArabicNumber(ayah.numberInSurah)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookmarkAyah(activeSurah.number, ayah.numberInSurah)
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                          isMarked
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isMarked ? 'fill-current' : ''}`} />
                        <span>{isMarked ? t.quranBookmarked : t.quranBookmark}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Previous / Next Surah Footer Navigation */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && setSelectedSurahNum(activeSurah.number - 1)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#13293D] shadow-sm hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 cursor-pointer"
          >
            <PrevIcon className="h-4 w-4" />
            <span>{t.quranPrevSurah}</span>
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && setSelectedSurahNum(activeSurah.number + 1)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#13293D] px-3 text-xs font-bold text-white shadow-sm hover:bg-[#0f2233] disabled:opacity-40 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            <span>{t.quranNextSurah}</span>
            <NextIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // All 114 Surahs Directory View
  const filterTabs: Array<{ id: QuranFilter; label: string }> = [
    { id: 'all', label: t.quranFilterAll },
    { id: 'meccan', label: t.quranMeccan },
    { id: 'medinan', label: t.quranMedinan },
    { id: 'favorites', label: t.quranFilterFavorites },
  ];

  return (
    <div className="px-4 pt-2 pb-4">
      <section aria-label={t.quranTitle} className="space-y-3">
        {/* Hero Summary Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#13293D] via-[#123846] to-[#0F766E] p-5 text-white shadow-[0_8px_24px_rgba(15,36,56,0.16)]">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight">{t.quranTitle}</h1>
              <p className="mt-1 text-xs text-emerald-100/90">
                {formatArabicNumber(114)} {t.quranSurahsLabel} • {formatArabicNumber(6236)}{' '}
                {t.quranAyahsLabel}
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              <BookOpen className="h-6 w-6 text-amber-300" />
            </div>
          </div>

          <p
            dir="rtl"
            className="font-quran relative z-10 mt-3 border-t border-white/15 pt-2.5 text-center text-lg text-amber-200/95"
          >
            {BISMILLAH_DISPLAY}
          </p>
        </div>

        {/* Continue Reading Bookmark Card */}
        {bookmarkedSurah && bookmark && (
          <button
            type="button"
            data-testid="quran-continue-btn"
            onClick={() => setSelectedSurahNum(bookmarkedSurah.number)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-start shadow-sm hover:bg-amber-100/80 dark:border-amber-800/40 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
                <Bookmark className="h-4 w-4 fill-current" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  {t.quranContinueReading}
                </p>
                <p className="truncate text-sm font-bold text-[#13293D] dark:text-slate-100">
                  سورة {bookmarkedSurah.nameArabic} • {t.quranAyahWord}{' '}
                  {formatArabicNumber(bookmark.ayahNumber)}
                </p>
              </div>
            </div>
            <NextIcon className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
          </button>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.quranSearchPlaceholder}
            aria-label={t.quranSearchPlaceholder}
            data-testid="quran-search-input"
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white ps-10 pe-10 text-sm text-[#13293D] placeholder:text-slate-400 shadow-[0_2px_10px_rgba(15,36,56,0.04)] focus:border-[#0F766E] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.closeLabel}
              className="absolute top-1/2 end-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-white p-1.5 shadow-[0_2px_10px_rgba(15,36,56,0.04)] dark:border dark:border-slate-800 dark:bg-slate-900">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`h-8 rounded-xl px-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#13293D] text-white dark:bg-emerald-600'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Surahs List */}
        {filteredSurahs.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm dark:border dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {filter === 'favorites' ? t.quranNoFavorites : t.quranNoResults}
            </p>
          </div>
        ) : (
          <div
            data-testid="quran-surah-list"
            className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_14px_rgba(15,36,56,0.05)] divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800"
          >
            {filteredSurahs.map((surah) => {
              const isFav = favorites.includes(surah.number);
              const cached = isSurahCached(surah.number);
              return (
                <div
                  key={surah.number}
                  data-testid={`surah-item-${surah.number}`}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-slate-50/90 dark:hover:bg-slate-800/60"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSurahNum(surah.number)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-start cursor-pointer"
                  >
                    {/* Ornamental diamond surah number */}
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                      <span className="absolute h-7 w-7 rotate-45 rounded-[6px] border border-[#0F766E]/35 bg-emerald-50/80 dark:border-emerald-500/40 dark:bg-emerald-950/50" />
                      <span className="relative text-xs font-bold tabular-nums text-[#13293D] dark:text-emerald-300">
                        {formatArabicNumber(surah.number)}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-quran truncate text-xl font-bold leading-tight text-[#13293D] dark:text-slate-100">
                          {surah.nameArabic}
                        </span>
                        {cached && (
                          <span
                            title={t.quranSavedOffline}
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {surah.revelationType === 'meccan' ? t.quranMeccan : t.quranMedinan} •{' '}
                        {formatArabicNumber(surah.ayahCount)} {t.quranAyahsLabel}
                      </p>
                    </div>

                    <span className="shrink-0 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {surah.nameLatin}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(surah.number)}
                    aria-label={`${isFav ? t.quranUnfavorite : t.quranFavorite}: ${surah.nameArabic}`}
                    aria-pressed={isFav}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg cursor-pointer ${
                      isFav
                        ? 'text-amber-500'
                        : 'text-slate-300 hover:text-amber-400 dark:text-slate-600'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
