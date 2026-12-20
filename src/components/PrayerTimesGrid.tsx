import { Bell, BellOff, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatMinutesClockOnly,
  type CorePrayerKey,
  type DayPrayerTimes,
  type NextPrayerInfo,
} from '../utils/prayerTimes';
import { CORE_PRAYER_KEYS, type Translations } from '../utils/i18n';

interface PrayerTimesGridProps {
  t: Translations;
  times: DayPrayerTimes;
  tomorrowFajrMinutes: number;
  nextPrayer: NextPrayerInfo;
  monthIndex: number;
  use12Hour: boolean;
  alertsEnabled: Record<CorePrayerKey, boolean>;
  onToggleAlert: (key: CorePrayerKey) => void;
  onOpenMonthly: () => void;
}

export function PrayerTimesGrid({
  t,
  times,
  tomorrowFajrMinutes,
  nextPrayer,
  monthIndex,
  use12Hour,
  alertsEnabled,
  onToggleAlert,
  onOpenMonthly,
}: PrayerTimesGridProps) {
  const ChevronIcon = t.dir === 'rtl' ? ChevronLeft : ChevronRight;
  const currentMonthName = t.gregorianMonths[monthIndex] ?? '';

  return (
    <section aria-label={t.navToday} className="space-y-2.5 px-4 pt-2 pb-4">
      {CORE_PRAYER_KEYS.map((key) => {
        const isNext = !nextPrayer.isTomorrowFajr && nextPrayer.nextPrayer === key;
        const isTomorrowFirst = nextPrayer.isTomorrowFajr && key === 'fajr';
        const isHighlighted = isNext || isTomorrowFirst;
        const minutes = isTomorrowFirst ? tomorrowFajrMinutes : times[key];
        const formatted = formatMinutesClockOnly(minutes, use12Hour);
        const alertOn = alertsEnabled[key];
        const isSunrise = key === 'sunrise';

        return (
          <div
            key={key}
            data-testid={`prayer-card-${key}`}
            data-active={isHighlighted ? 'true' : 'false'}
            className={`flex items-center justify-between gap-3 rounded-2xl px-5 py-3.5 ${
              isHighlighted
                ? 'border-2 border-[#10B981] bg-[#E5F9F3] shadow-[0_4px_18px_rgba(16,185,129,0.12)] dark:border-emerald-400 dark:bg-emerald-950/45'
                : 'border border-transparent bg-white shadow-[0_2px_10px_rgba(15,36,56,0.04)] dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            {/* Start: Prayer Name + Optional Next Prayer Pill */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`text-lg font-semibold ${
                  isHighlighted
                    ? 'text-[#0F2438] dark:text-white'
                    : 'text-[#13293D] dark:text-slate-100'
                }`}
              >
                {t.prayers[key]}
              </span>

              {isHighlighted && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8CE0C7] bg-[#D1F4EA] px-2.5 py-0.5 text-xs font-semibold text-[#0F766E] dark:border-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#10B981] dark:bg-emerald-400"
                  />
                  <span>
                    {isTomorrowFirst ? t.tomorrowLabel : t.upcomingBadge}
                  </span>
                </span>
              )}
            </div>

            {/* End: Time + Bell Toggle */}
            <div className="flex shrink-0 items-center gap-4">
              <span
                dir="ltr"
                className={`font-clock-tabular text-2xl font-bold tracking-tight ${
                  isHighlighted
                    ? 'text-[#0F2438] dark:text-white'
                    : 'text-[#0F2438] dark:text-slate-100'
                }`}
              >
                {formatted}
              </span>

              <button
                type="button"
                onClick={() => onToggleAlert(key)}
                aria-label={`${t.prayers[key]} — ${alertOn ? t.alertOn : t.alertOff}`}
                aria-pressed={alertOn}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                  isSunrise && !alertOn
                    ? 'text-slate-300 opacity-0 hover:opacity-100 focus-visible:opacity-100 dark:text-slate-600'
                    : alertOn
                      ? isHighlighted
                        ? 'text-[#0F9F76] hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/50'
                        : 'text-[#13293D] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500 dark:text-slate-600 dark:hover:bg-slate-800'
                }`}
              >
                {alertOn ? (
                  <Bell className="h-4 w-4 fill-current" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        );
      })}

      {/* Monthly Schedule Quick Link Card (matching reference bottom card) */}
      <button
        type="button"
        onClick={onOpenMonthly}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-transparent bg-white px-5 py-3.5 text-start shadow-[0_2px_10px_rgba(15,36,56,0.04)] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5F9F3] text-[#0F9F76] dark:bg-emerald-950/60 dark:text-emerald-400">
            <CalendarDays className="h-4 w-4" />
          </span>
          <span className="truncate text-base font-semibold text-[#13293D] dark:text-slate-100">
            {t.monthlyInPrefix} {currentMonthName}
          </span>
        </div>

        <ChevronIcon className="h-4 w-4 shrink-0 text-[#647B8C] dark:text-slate-400" />
      </button>
    </section>
  );
}
