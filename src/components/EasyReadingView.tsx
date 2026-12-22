import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gauge,
  HelpCircle,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { QURAN_SURAHS, type SurahMeta } from '../data/quranSurahs';
import { OFFLINE_SURAH_NUMBERS } from '../data/kurdishQuranCurated';
import {
  BISMILLAH_DISPLAY,
  filterSurahs,
  formatArabicNumber,
  getAyahAudioUrls,
  shouldShowBismillahHeader,
} from '../utils/quranHelpers';
import {
  fetchSurahContent,
  isSurahCached,
  type SurahContent,
} from '../utils/quranApi';
import { transliterateAyahToKurdish } from '../utils/kurdishTajweed';
import type { Translations } from '../utils/i18n';

interface EasyReadingViewProps {
  t: Translations;
  initialSurahNumber?: number | null;
}

type EasyFilter = 'all' | 'offline' | 'meccan' | 'medinan';

const FONT_SIZE_KEY = 'kurdistan_easy_quran_font_size_v1';
const LAST_SURAH_KEY = 'kurdistan_easy_quran_last_surah_v1';
const SHOW_RULES_KEY = 'kurdistan_easy_quran_show_rules_v1';

const MIN_FONT_SIZE = 18;
const MAX_FONT_SIZE = 32;
const DEFAULT_FONT_SIZE = 21;

function loadFontSize(): number {
  try {
    const val = Number(window.localStorage.getItem(FONT_SIZE_KEY));
    if (Number.isFinite(val) && val >= MIN_FONT_SIZE && val <= MAX_FONT_SIZE) {
      return val;
    }
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_FONT_SIZE;
}

function loadShowRules(): boolean {
  try {
    const raw = window.localStorage.getItem(SHOW_RULES_KEY);
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function EasyReadingView({ t, initialSurahNumber = null }: EasyReadingViewProps) {
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(
    initialSurahNumber
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<EasyFilter>('all');
  const [fontSize, setFontSize] = useState<number>(loadFontSize);
  const [showRules, setShowRules] = useState<boolean>(loadShowRules);
  const [showGuide, setShowGuide] = useState(false);

  const [surahContent, setSurahContent] = useState<SurahContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // Audio playback state (supports both single-ayah and auto-advancing surah play)
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [audioLoadingAyah, setAudioLoadingAyah] = useState<number | null>(null);
  const [audioErrorAyah, setAudioErrorAyah] = useState<number | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 0.8>(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahRowRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const BackIcon = t.dir === 'rtl' ? ArrowRight : ArrowLeft;
  const PrevIcon = t.dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = t.dir === 'rtl' ? ChevronLeft : ChevronRight;

  useEffect(() => {
    if (initialSurahNumber !== null) {
      setSelectedSurahNum(initialSurahNumber);
    }
  }, [initialSurahNumber]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, String(fontSize));
    } catch {
      // Ignore
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SHOW_RULES_KEY, String(showRules));
    } catch {
      // Ignore
    }
  }, [showRules]);

  useEffect(() => {
    if (selectedSurahNum !== null) {
      try {
        window.localStorage.setItem(LAST_SURAH_KEY, String(selectedSurahNum));
      } catch {
        // Ignore
      }
    }
  }, [selectedSurahNum]);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setPlayingAyah(null);
    setAudioLoadingAyah(null);
    setAudioErrorAyah(null);
    setAutoAdvance(false);
  }

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [selectedSurahNum]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Load selected surah ayahs (offline bundle first, then localStorage cache, then API)
  useEffect(() => {
    if (selectedSurahNum === null) return;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);
    setSurahContent(null);
    stopAudio();

    fetchSurahContent(selectedSurahNum, controller.signal)
      .then((content) => {
        if (!controller.signal.aborted) {
          setSurahContent(content);
          setLoading(false);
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

  const activeSurah: SurahMeta | null = useMemo(
    () =>
      selectedSurahNum !== null
        ? QURAN_SURAHS.find((s) => s.number === selectedSurahNum) ?? null
        : null,
    [selectedSurahNum]
  );

  // Transliterate loaded ayahs via Tajweed-aware Kurdish engine
  const processedAyahs = useMemo(() => {
    if (!surahContent) return [];
    return surahContent.ayahs.map((ayah) => ({
      ...ayah,
      ...transliterateAyahToKurdish(ayah.text),
    }));
  }, [surahContent]);

  const filteredSurahs = useMemo(() => {
    if (filter === 'offline') {
      const base = filterSurahs(query, 'all', [], QURAN_SURAHS);
      return base.filter((s) => isSurahCached(s.number));
    }
    return filterSurahs(query, filter, [], QURAN_SURAHS);
  }, [query, filter]);

  const lastVisitedSurah: SurahMeta | null = useMemo(() => {
    try {
      const saved = Number(window.localStorage.getItem(LAST_SURAH_KEY));
      return QURAN_SURAHS.find((s) => s.number === saved) ?? QURAN_SURAHS[0];
    } catch {
      return QURAN_SURAHS[0];
    }
  }, [selectedSurahNum]);

  function playSpecificAyah(
    surahNum: number,
    ayahNum: number,
    shouldAutoContinue: boolean
  ) {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }

    const urls = getAyahAudioUrls(surahNum, ayahNum);
    let urlIdx = 0;

    setAutoAdvance(shouldAutoContinue);
    setAudioErrorAyah(null);
    setAudioLoadingAyah(ayahNum);
    setPlayingAyah(null);

    const rowEl = ayahRowRefs.current[ayahNum];
    rowEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const tryPlay = () => {
      const audio = new Audio(urls[urlIdx]);
      audio.playbackRate = playbackSpeed;
      audioRef.current = audio;

      audio.addEventListener('playing', () => {
        if (audioRef.current !== audio) return;
        setAudioLoadingAyah(null);
        setPlayingAyah(ayahNum);
      });

      audio.addEventListener('ended', () => {
        if (audioRef.current !== audio) return;
        setPlayingAyah(null);
        if (shouldAutoContinue && surahContent) {
          const nextAyah = ayahNum + 1;
          if (nextAyah <= surahContent.ayahs.length) {
            playSpecificAyah(surahNum, nextAyah, true);
            return;
          }
        }
        setAutoAdvance(false);
      });

      audio.addEventListener('error', () => {
        if (audioRef.current !== audio) return;
        if (urlIdx + 1 < urls.length) {
          urlIdx++;
          tryPlay();
        } else {
          setAudioLoadingAyah(null);
          setPlayingAyah(null);
          setAudioErrorAyah(ayahNum);
          setAutoAdvance(false);
        }
      });

      void audio.play().catch(() => {
        if (audioRef.current !== audio) return;
        if (urlIdx + 1 < urls.length) {
          urlIdx++;
          tryPlay();
        } else {
          setAudioLoadingAyah(null);
          setPlayingAyah(null);
          setAudioErrorAyah(ayahNum);
          setAutoAdvance(false);
        }
      });
    };

    tryPlay();
  }

  function handleTogglePlayAll() {
    if (!activeSurah || !surahContent) return;
    if (playingAyah !== null || audioLoadingAyah !== null) {
      stopAudio();
      return;
    }
    playSpecificAyah(activeSurah.number, 1, true);
  }

  function handleToggleSingleAyah(ayahNum: number) {
    if (!activeSurah) return;
    if (playingAyah === ayahNum || audioLoadingAyah === ayahNum) {
      stopAudio();
      return;
    }
    playSpecificAyah(activeSurah.number, ayahNum, false);
  }

  // Reader View for Selected Surah
  if (activeSurah) {
    const hasPrev = activeSurah.number > 1;
    const hasNext = activeSurah.number < 114;
    const isAnyPlaying = playingAyah !== null || audioLoadingAyah !== null;

    return (
      <div className="px-4 pt-2 pb-6" data-testid="easy-quran-reader">
        {/* Compact Sticky Reader Bar */}
        <div className="sticky top-2 z-20 mb-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,36,56,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="easy-quran-back-btn"
              onClick={() => {
                stopAudio();
                setSelectedSurahNum(null);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-[#13293D] hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BackIcon className="h-4 w-4" />
              <span>{t.quranBackToList}</span>
            </button>

            <div className="min-w-0 flex-1 text-center">
              <h1 className="font-quran truncate text-xl font-bold leading-tight text-[#13293D] dark:text-slate-100">
                سورة {activeSurah.nameArabic}
              </h1>
              <p className="mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span>{t.easyQuranTitle}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">|</span>
                <span>
                  {formatArabicNumber(activeSurah.ayahCount)} {t.quranAyahsLabel}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowRules((v) => !v)}
              aria-pressed={showRules}
              className={`inline-flex h-10 items-center rounded-xl border px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showRules
                  ? 'border-emerald-600/40 bg-emerald-50 text-[#0F766E] dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t.easyQuranShowRules}
            </button>
          </div>

          {/* Audio + Speed + Font Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="easy-quran-play-all"
                onClick={handleTogglePlayAll}
                disabled={loading || loadError || !surahContent}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  isAnyPlaying
                    ? 'bg-[#0F766E] text-white dark:bg-emerald-600'
                    : 'bg-emerald-50 text-[#0F766E] hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300'
                }`}
              >
                {audioLoadingAyah !== null && autoAdvance ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isAnyPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                <span>{isAnyPlaying ? t.quranAudioPause : t.easyQuranPlayAll}</span>
              </button>

              <button
                type="button"
                data-testid="easy-quran-speed-btn"
                onClick={() => setPlaybackSpeed((s) => (s === 1 ? 0.8 : 1))}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-[#13293D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Gauge className="h-3.5 w-3.5 text-[#0F766E] dark:text-emerald-400" />
                <span>
                  {playbackSpeed === 1 ? t.easyQuranSpeedNormal : t.easyQuranSpeedSlow}
                </span>
              </button>
            </div>

            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                data-testid="easy-quran-font-dec"
                aria-label={t.quranFontSmaller}
                onClick={() => setFontSize((s) => Math.max(MIN_FONT_SIZE, s - 2))}
                className="flex h-9 w-9 items-center justify-center text-slate-600 hover:text-[#13293D] dark:text-slate-300 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[26px] text-center text-[11px] font-bold tabular-nums text-[#13293D] dark:text-slate-200">
                {fontSize}
              </span>
              <button
                type="button"
                data-testid="easy-quran-font-inc"
                aria-label={t.quranFontLarger}
                onClick={() => setFontSize((s) => Math.min(MAX_FONT_SIZE, s + 2))}
                className="flex h-9 w-9 items-center justify-center text-slate-600 hover:text-[#13293D] dark:text-slate-300 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Reading Surface */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(15,36,56,0.06)] dark:border-slate-800 dark:bg-slate-900">
          {shouldShowBismillahHeader(activeSurah.number) && (
            <div className="border-b border-slate-100 bg-[#FFFCF5] px-5 py-4 text-center dark:border-slate-800 dark:bg-[#101824]">
              <p
                dir="rtl"
                className="font-quran text-2xl font-bold leading-relaxed text-[#13293D] dark:text-slate-100"
              >
                {BISMILLAH_DISPLAY}
              </p>
              <p
                dir="rtl"
                className="mt-1 text-base font-bold text-[#0F766E] dark:text-emerald-400"
              >
                {t.easyQuranBismillahKu}
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-slate-500 dark:text-slate-400">
              <Loader2 className="h-7 w-7 animate-spin text-[#0F766E] dark:text-emerald-400" />
              <p className="text-sm font-medium">{t.quranLoading}</p>
            </div>
          ) : loadError || !surahContent ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <BookOpenCheck className="h-8 w-8 text-amber-600/80 dark:text-amber-400" />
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
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {processedAyahs.map((ayah) => {
                const isActive = playingAyah === ayah.numberInSurah;
                const isBuffering = audioLoadingAyah === ayah.numberInSurah;
                const hasError = audioErrorAyah === ayah.numberInSurah;

                return (
                  <div
                    key={ayah.numberInSurah}
                    ref={(el) => {
                      ayahRowRefs.current[ayah.numberInSurah] = el;
                    }}
                    data-testid={`easy-ayah-${ayah.numberInSurah}`}
                    className={`p-4 transition-colors sm:p-5 ${
                      isActive ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''
                    }`}
                  >
                    {/* Ayah Header: Number + Audio Trigger */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                        {t.quranAyahWord} {formatArabicNumber(ayah.numberInSurah)}
                      </span>

                      <button
                        type="button"
                        data-testid={`easy-ayah-play-${ayah.numberInSurah}`}
                        onClick={() => handleToggleSingleAyah(ayah.numberInSurah)}
                        aria-label={`${t.easyQuranPlayAyah} ${ayah.numberInSurah}`}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#0F766E] text-white dark:bg-emerald-600'
                            : hasError
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                              : 'bg-slate-100 text-[#13293D] hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {isBuffering ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : isActive ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : hasError ? (
                          <Volume2 className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        <span>
                          {isActive
                            ? t.quranAudioPause
                            : hasError
                              ? t.quranAudioError
                              : t.previewPlayLabel}
                        </span>
                      </button>
                    </div>

                    {/* Line 1: Authentic Uthmani Arabic */}
                    <p
                      dir="rtl"
                      style={{ fontSize: `${fontSize + 4}px` }}
                      className="font-quran text-right leading-[2.1] text-[#13293D] dark:text-slate-100"
                    >
                      {ayah.text}{' '}
                      <span className="inline-block px-1 text-[0.75em] font-bold text-[#0F766E] dark:text-emerald-400">
                        ﴿{formatArabicNumber(ayah.numberInSurah)}﴾
                      </span>
                    </p>

                    {/* Line 2: Scholarly Kurdish Tajweed Reading */}
                    <div className="mt-3 rounded-2xl bg-[#F4FAF8] px-4 py-3 dark:bg-[#0D2124]">
                      <p
                        dir="rtl"
                        data-testid={`easy-ayah-ku-${ayah.numberInSurah}`}
                        style={{ fontSize: `${fontSize}px` }}
                        className="text-right font-bold leading-[1.95] text-[#0B4F46] dark:text-emerald-200"
                      >
                        {ayah.kurdish}
                      </p>
                    </div>

                    {/* Optional Unboxed Tajweed Rules Applied */}
                    {showRules && ayah.rules.length > 0 && (
                      <p className="mt-2.5 text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                        {ayah.rules
                          .map((r) => t.easyQuranRules[r])
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Prev / Next Surah Navigation */}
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

  // Surah Directory View for Easy Reading
  const filterTabs: Array<{ id: EasyFilter; label: string }> = [
    { id: 'all', label: t.quranFilterAll },
    { id: 'offline', label: t.easyQuranFilterReady },
    { id: 'meccan', label: t.quranMeccan },
    { id: 'medinan', label: t.quranMedinan },
  ];

  return (
    <div className="px-4 pt-2 pb-4" data-testid="easy-quran-directory">
      <section aria-label={t.easyQuranTitle} className="space-y-3">
        {/* Editorial Hero Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0F4C46] via-[#123846] to-[#13293D] p-5 text-white shadow-[0_8px_24px_rgba(15,36,56,0.16)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight">{t.easyQuranTitle}</h1>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">
                {t.easyQuranSubtitle}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
              <BookOpenCheck className="h-5 w-5 text-amber-300" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3">
            <button
              type="button"
              data-testid="easy-quran-quick-fatihah"
              onClick={() => setSelectedSurahNum(lastVisitedSurah.number)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-[#13293D] hover:bg-emerald-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current text-[#0F766E]" />
              <span className="font-quran text-sm">سورة {lastVisitedSurah.nameArabic}</span>
            </button>

            <button
              type="button"
              data-testid="easy-quran-guide-toggle"
              onClick={() => setShowGuide((v) => !v)}
              aria-expanded={showGuide}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t.easyQuranGuideBtn}</span>
              {showGuide ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Scholarly Tajweed Key */}
        {showGuide && (
          <div
            data-testid="easy-quran-guide-panel"
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,36,56,0.05)] divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800"
          >
            {t.easyQuranGuideItems.map((item, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#13293D] dark:text-slate-100">
                    {item.title}
                  </h2>
                  <span className="shrink-0 text-sm font-bold text-[#0F766E] dark:text-emerald-400">
                    {item.symbol}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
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
            data-testid="easy-quran-search-input"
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

        {/* Filter Segmented Control */}
        <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-white p-1.5 shadow-[0_2px_10px_rgba(15,36,56,0.04)] dark:border dark:border-slate-800 dark:bg-slate-900">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`h-9 rounded-xl px-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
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
              {t.quranNoResults}
            </p>
          </div>
        ) : (
          <div
            data-testid="easy-quran-surah-list"
            className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_14px_rgba(15,36,56,0.05)] divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800"
          >
            {filteredSurahs.map((surah) => {
              const readyOffline = OFFLINE_SURAH_NUMBERS.has(surah.number) || isSurahCached(surah.number);
              return (
                <button
                  key={surah.number}
                  type="button"
                  data-testid={`easy-surah-item-${surah.number}`}
                  onClick={() => setSelectedSurahNum(surah.number)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-start hover:bg-slate-50/90 dark:hover:bg-slate-800/60 cursor-pointer"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                      <span className="absolute h-7 w-7 rotate-45 rounded-[6px] border border-[#0F766E]/35 bg-emerald-50/80 dark:border-emerald-500/40 dark:bg-emerald-950/50" />
                      <span className="relative text-xs font-bold tabular-nums text-[#13293D] dark:text-emerald-300">
                        {formatArabicNumber(surah.number)}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <h2 className="font-quran truncate text-xl font-bold leading-tight text-[#13293D] dark:text-slate-100">
                        {surah.nameArabic}
                      </h2>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <span>{surah.revelationType === 'meccan' ? t.quranMeccan : t.quranMedinan}</span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">|</span>
                        <span>
                          {formatArabicNumber(surah.ayahCount)} {t.quranAyahsLabel}
                        </span>
                        {readyOffline && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">|</span>
                            <span className="text-[#0F766E] dark:text-emerald-400">{t.easyQuranFilterReady}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <NextIcon className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
