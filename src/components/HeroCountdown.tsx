import {
  formatCountdown,
  formatMinutesClockOnly,
  getHijriDateString,
  type DayPrayerTimes,
  type KurdistanNowParts,
  type NextPrayerInfo,
} from '../utils/prayerTimes';
import type { Dialect, Translations } from '../utils/i18n';

interface HeroCountdownProps {
  t: Translations;
  dialect: Dialect;
  nowParts: KurdistanNowParts;
  todayTimes: DayPrayerTimes;
  nextPrayer: NextPrayerInfo;
  use12Hour: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function HeroCountdown({
  t,
  dialect,
  nowParts,
  todayTimes,
  nextPrayer,
  use12Hour,
}: HeroCountdownProps) {
  const displayHour = use12Hour
    ? nowParts.hour % 12 === 0
      ? 12
      : nowParts.hour % 12
    : nowParts.hour;

  const liveClockFormatted = `${pad2(displayHour)}:${pad2(nowParts.minute)}:${pad2(
    nowParts.second
  )}`;

  const gregorianDateText = `${t.weekdays[nowParts.weekday]}، ${pad2(
    nowParts.day
  )}/${pad2(nowParts.month)}/${nowParts.year}`;
  const hijriDateText = getHijriDateString(
    nowParts.year,
    nowParts.month,
    nowParts.day,
    dialect === 'en'
  );

  const currentPrayerMinutes = todayTimes[nextPrayer.currentPrayer];
  const currentTimeFormatted = formatMinutesClockOnly(currentPrayerMinutes, use12Hour);
  const nextTimeFormatted = formatMinutesClockOnly(nextPrayer.nextPrayerMinutes, use12Hour);
  const countdownText = formatCountdown(nextPrayer.remainingSeconds);

  return (
    <section aria-label={t.nextPrayerLabel} className="px-4 pt-2 pb-1">
      {/* Big Centered Live Clock */}
      <div className="text-center">
        <div
          data-testid="kurdistan-clock"
          dir="ltr"
          className="font-clock-tabular text-[44px] font-bold leading-none tracking-tight text-[#0F2438] dark:text-white sm:text-[50px]"
        >
          {liveClockFormatted}
        </div>

        {/* Single-line Weekday + Date + Hijri */}
        <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-[#4B6174] dark:text-slate-400 sm:text-sm">
          <span>{gregorianDateText}</span>
          {hijriDateText && (
            <>
              <span aria-hidden="true" className="text-teal-500">
                •
              </span>
              <span>{hijriDateText}</span>
            </>
          )}
        </p>
      </div>

      {/* Sleek Progress & Countdown Card */}
      <div className="mt-4 rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_14px_rgba(15,36,56,0.05)] dark:border dark:border-slate-800 dark:bg-slate-900">
        <div
          role="progressbar"
          aria-valuenow={nextPrayer.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.nextPrayerLabel}
          className="h-2 w-full overflow-hidden rounded-full bg-[#EEF3F7] dark:bg-slate-800"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${
              t.dir === 'rtl'
                ? 'bg-gradient-to-l from-emerald-500 via-teal-500 to-amber-400'
                : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400'
            }`}
            style={{ width: `${nextPrayer.progressPercent}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="text-xs font-medium text-[#647B8C] dark:text-slate-400 sm:text-sm whitespace-nowrap">
            <span>{t.prayers[nextPrayer.currentPrayer]} </span>
            <span className="font-clock-tabular font-semibold" dir="ltr">
              {currentTimeFormatted}
            </span>
          </div>

          <div
            data-testid="countdown-timer"
            className="flex items-baseline gap-1.5 text-center whitespace-nowrap"
          >
            <span className="text-sm font-bold text-[#13293D] dark:text-slate-200">
              {t.remainingShort}
            </span>
            <span
              dir="ltr"
              className="font-clock-tabular text-lg font-bold tracking-tight text-[#0F2438] dark:text-white sm:text-xl"
            >
              {countdownText}
            </span>
          </div>

          <div className="text-xs font-medium text-[#647B8C] dark:text-slate-400 sm:text-sm whitespace-nowrap">
            <span>{t.prayers[nextPrayer.nextPrayer]} </span>
            <span className="font-clock-tabular font-semibold" dir="ltr">
              {nextTimeFormatted}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
