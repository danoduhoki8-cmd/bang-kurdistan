import { useEffect, useMemo, useState } from 'react';
import { Check, HeartHandshake, RotateCcw } from 'lucide-react';
import {
  ADHKAR_ITEMS,
  DHIKR_CATEGORIES,
  type DhikrCategoryId,
  type DhikrItem,
} from '../data/adhkarData';
import {
  getAdhkarByCategory,
  getCategoryProgress,
  incrementDhikrCount,
} from '../utils/adhkarHelpers';
import { formatArabicNumber } from '../utils/quranHelpers';
import type { Dialect, Translations } from '../utils/i18n';

interface AdhkarViewProps {
  t: Translations;
  dialect: Dialect;
  todayDateKey: string;
}

const COUNTS_KEY_PREFIX = 'kurdistan_adhkar_counts_v1_';
const TASBIH_TOTAL_KEY = 'kurdistan_tasbih_total_v1';

function loadDailyCounts(dateKey: string): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(`${COUNTS_KEY_PREFIX}${dateKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

function loadTasbihTotal(): number {
  try {
    const raw = Number(window.localStorage.getItem(TASBIH_TOTAL_KEY));
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

function gentleHaptic(ms = 15) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      // Ignore vibration restrictions
    }
  }
}

export function AdhkarView({ t, dialect, todayDateKey }: AdhkarViewProps) {
  const [activeCategory, setActiveCategory] = useState<DhikrCategoryId>('morning');
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    loadDailyCounts(todayDateKey)
  );
  const [tasbihIndex, setTasbihIndex] = useState(0);
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihTotal, setTasbihTotal] = useState<number>(loadTasbihTotal);

  useEffect(() => {
    setCounts(loadDailyCounts(todayDateKey));
  }, [todayDateKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `${COUNTS_KEY_PREFIX}${todayDateKey}`,
        JSON.stringify(counts)
      );
    } catch {
      // Ignore storage failures
    }
  }, [counts, todayDateKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TASBIH_TOTAL_KEY, String(tasbihTotal));
    } catch {
      // Ignore storage failures
    }
  }, [tasbihTotal]);

  const categoryMeta = useMemo(
    () => DHIKR_CATEGORIES.find((c) => c.id === activeCategory) ?? DHIKR_CATEGORIES[0],
    [activeCategory]
  );

  const items = useMemo(
    () => getAdhkarByCategory(ADHKAR_ITEMS, activeCategory),
    [activeCategory]
  );

  const generalItems = useMemo(
    () => getAdhkarByCategory(ADHKAR_ITEMS, 'general'),
    []
  );

  const selectedTasbih: DhikrItem = generalItems[tasbihIndex % generalItems.length] ?? generalItems[0];

  const progress = useMemo(
    () => getCategoryProgress(items, counts),
    [items, counts]
  );

  function handleIncrement(item: DhikrItem) {
    const current = counts[item.id] ?? 0;
    if (current >= item.targetCount) return;
    const next = incrementDhikrCount(current, item.targetCount);
    gentleHaptic(next >= item.targetCount ? 45 : 14);
    setCounts((prev) => ({ ...prev, [item.id]: next }));
  }

  function handleResetItem(itemId: string) {
    setCounts((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }

  function handleResetCategory() {
    setCounts((prev) => {
      const next = { ...prev };
      for (const item of items) {
        delete next[item.id];
      }
      return next;
    });
  }

  function handleTasbihTap() {
    const next = tasbihCount + 1;
    setTasbihCount(next);
    setTasbihTotal((prev) => prev + 1);
    gentleHaptic(next % 33 === 0 ? 50 : 14);
  }

  return (
    <div className="px-4 pt-2 pb-6">
      <section aria-label={t.adhkarTitle} className="space-y-3">
        {/* Hero Summary & Progress Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-[#13293D] via-[#123846] to-[#0F766E] p-5 text-white shadow-[0_8px_24px_rgba(15,36,56,0.16)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight">{t.adhkarTitle}</h1>
              <p className="mt-1 text-xs text-emerald-100/90">
                {categoryMeta.subtitle[dialect]}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <HeartHandshake className="h-5 w-5 text-amber-300" />
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-50">
              <span>
                {t.adhkarCompletedLabel}: {formatArabicNumber(progress.completed)} /{' '}
                {formatArabicNumber(progress.total)}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-clock-tabular text-amber-300">{progress.percent}%</span>
                {progress.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCategory}
                    aria-label={t.adhkarResetCategory}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Category Selector Tabs — all 5 fit cleanly without clipping */}
        <div
          className="grid grid-cols-5 gap-1 rounded-2xl bg-white p-1.5 shadow-[0_2px_10px_rgba(15,36,56,0.04)] dark:border dark:border-slate-800 dark:bg-slate-900"
          role="tablist"
          aria-label={t.adhkarTitle}
        >
          {DHIKR_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                data-testid={`adhkar-tab-${cat.id}`}
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`h-9 rounded-xl px-1 text-[10.5px] font-semibold leading-tight transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#13293D] text-white shadow-sm dark:bg-emerald-600'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {cat.label[dialect]}
              </button>
            );
          })}
        </div>

        {/* Interactive Circular Tasbih Counter (shown at top of Tasbih category) */}
        {activeCategory === 'general' && selectedTasbih && (
          <div
            data-testid="tasbih-counter-card"
            className="rounded-3xl border border-amber-200/70 bg-[#FFFCF5] p-5 text-center shadow-[0_4px_18px_rgba(15,36,56,0.06)] dark:border-amber-800/30 dark:bg-[#101824]"
          >
            <div className="flex flex-wrap justify-center gap-1.5">
              {generalItems.map((item, idx) => {
                const shortLabel =
                  item.id === 'g_subhan_azim'
                    ? 'سُبْحَانَ اللَّهِ'
                    : item.id === 'g_salawat'
                      ? 'الصَّلَاةُ عَلَى النَّبِيِّ'
                      : item.id === 'g_hawqala'
                        ? 'لَا حَوْلَ وَلَا قُوَّةَ'
                        : item.id === 'g_astaghfirullah'
                          ? 'اسْتِغْفَار'
                          : 'لَا إِلَٰهَ إِلَّا اللَّهُ';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTasbihIndex(idx);
                      setTasbihCount(0);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                      idx === tasbihIndex % generalItems.length
                        ? 'bg-[#0F766E] text-white dark:bg-emerald-600'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            <p
              dir="rtl"
              className="font-quran mt-4 text-2xl font-bold leading-relaxed text-[#13293D] dark:text-slate-100"
            >
              {selectedTasbih.arabic}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {selectedTasbih.meaning[dialect]}
            </p>

            <div className="mt-4 flex flex-col items-center gap-3">
              <button
                type="button"
                data-testid="tasbih-tap-btn"
                onClick={handleTasbihTap}
                className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#0F766E] to-[#13293D] text-white shadow-[0_10px_24px_rgba(15,118,110,0.32)] ring-4 ring-emerald-100 active:scale-95 transition-transform dark:ring-emerald-950/80 cursor-pointer"
              >
                <span className="font-clock-tabular text-3xl font-bold">
                  {tasbihCount}
                </span>
                <span className="text-[11px] text-emerald-100">{t.adhkarTapLabel}</span>
              </button>

              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {t.adhkarTotalLabel}:{' '}
                  <strong className="font-clock-tabular text-[#13293D] dark:text-slate-200">
                    {tasbihTotal}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setTasbihCount(0)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t.adhkarResetBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dhikr Cards with Arabic Text + Trilingual Meaning + Counter */}
        <div className="space-y-3" data-testid="adhkar-list">
          {items.map((item) => {
            const current = counts[item.id] ?? 0;
            const done = current >= item.targetCount;
            const pct = Math.min(100, Math.round((current / item.targetCount) * 100));

            return (
              <article
                key={item.id}
                data-testid={`dhikr-card-${item.id}`}
                data-done={done ? 'true' : 'false'}
                className={`overflow-hidden rounded-2xl border bg-white shadow-[0_2px_12px_rgba(15,36,56,0.05)] transition-colors dark:bg-slate-900 ${
                  done
                    ? 'border-emerald-300 dark:border-emerald-700/70'
                    : 'border-slate-200/75 dark:border-slate-800'
                }`}
              >
                <div className="p-4">
                  {/* Arabic Dhikr Text */}
                  <p
                    dir="rtl"
                    className="font-quran px-1 text-right text-[22px] font-medium leading-[2.2] text-[#13293D] dark:text-slate-100"
                  >
                    {item.arabic}
                  </p>

                  {/* Meaning / Translation Box */}
                  <div className="mt-3 rounded-xl border border-amber-200/60 bg-[#FFFCF5] p-3 dark:border-amber-800/30 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-[#0F766E] dark:text-emerald-400">
                      {t.adhkarMeaningLabel}:
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                      {item.meaning[dialect]}
                    </p>
                  </div>

                  {/* Footer: Source + Reset + Interactive Counter */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {item.source[dialect]}
                    </span>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {current > 0 && (
                        <button
                          type="button"
                          onClick={() => handleResetItem(item.id)}
                          aria-label={t.adhkarResetBtn}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        data-testid={`dhikr-count-btn-${item.id}`}
                        onClick={() => handleIncrement(item)}
                        className={`inline-flex h-9 min-w-[78px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold tabular-nums active:scale-95 transition-all cursor-pointer ${
                          done
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-[#13293D] text-white hover:bg-[#0f2233] dark:bg-emerald-600 dark:hover:bg-emerald-500'
                        }`}
                      >
                        {done && <Check className="h-3.5 w-3.5" />}
                        <span dir="ltr">
                          {current} / {item.targetCount}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subtle bottom progress stripe */}
                <div className="h-1 bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all duration-200 ${
                      done ? 'bg-emerald-500' : 'bg-[#0F766E]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
